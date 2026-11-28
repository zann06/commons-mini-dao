// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { TestBase } from "./utils/TestBase.sol";
import { CommonsToken } from "../src/CommonsToken.sol";
import { CommonsElection } from "../src/CommonsElection.sol";

contract CommonsElectionTest is TestBase {
    CommonsToken internal token;
    CommonsElection internal election;

    address internal alice = address(0xA11CE);
    address internal bob = address(0xB0B);
    address internal charlie = address(0xC4A);
    address internal dave = address(0xDA7E);

    uint256 internal constant VOTING_DURATION = 120;
    uint256 internal constant QUORUM_BPS = 5_000;

    string[] internal names;
    string[] internal bios;

    function setUp() public {
        vm.warp(1_000_000);
        vm.roll(10);
        token = new CommonsToken(address(this));
        _seed(alice, 100 ether);
        _seed(bob, 60 ether);
        _seed(charlie, 40 ether);

        // The election snapshots block.number - 1, so mint/delegation checkpoints must be
        // strictly in the past before an election can be created.
        vm.roll(11);

        names.push("Alice");
        names.push("Bob");
        names.push("Charlie");
        bios.push("Candidate one");
        bios.push("Candidate two");
        bios.push("Candidate three");
    }

    function _seed(address account, uint256 amount) internal {
        token.mint(account, amount);
        vm.prank(account);
        token.delegate(account);
    }

    function _deployElection() internal returns (CommonsElection) {
        vm.prank(alice);
        return new CommonsElection(
            token, "President", "Student body president", VOTING_DURATION, QUORUM_BPS, names, bios
        );
    }

    function _vote(CommonsElection target, address voter, uint16 index) internal {
        vm.prank(voter);
        target.castBallot(index, false);
    }

    function _abstain(CommonsElection target, address voter) internal {
        vm.prank(voter);
        target.castBallot(0, true);
    }

    function _advancePast() internal {
        vm.warp(block.timestamp + VOTING_DURATION + 1);
    }

    // ---------------------------------------------------------------- creation

    function testCreatesElectionWithSnapshotAndQuorum() public {
        CommonsElection e = _deployElection();
        assertEq(e.candidateCount(), 3);
        assertEq(e.creator(), alice);
        assertEq(e.quorumRequired(), 100 ether); // 200 supply * 50%
        assertEq(e.snapshotBlock(), uint64(block.number - 1));
        assertEq(e.getCandidate(0).name, "Alice");
        assertEq(e.getCandidate(2).bio, "Candidate three");
    }

    function testRejectsCreatorWithoutVotingPower() public {
        vm.prank(dave);
        expectRevert(CommonsElection.ProposerHasNoVotes.selector);
        new CommonsElection(token, "President", "desc", VOTING_DURATION, QUORUM_BPS, names, bios);
    }

    function testRejectsTooFewCandidates() public {
        string[] memory oneName = new string[](1);
        oneName[0] = "Solo";
        string[] memory oneBio = new string[](1);
        oneBio[0] = "Only";

        vm.prank(alice);
        expectRevert(CommonsElection.InvalidCandidateCount.selector);
        new CommonsElection(
            token, "President", "desc", VOTING_DURATION, QUORUM_BPS, oneName, oneBio
        );
    }

    function testRejectsDuplicateCandidateNames() public {
        string[] memory dupes = new string[](2);
        dupes[0] = "Same";
        dupes[1] = "Same";
        string[] memory twoBios = new string[](2);
        twoBios[0] = "a";
        twoBios[1] = "b";

        vm.prank(alice);
        expectRevert(CommonsElection.DuplicateCandidate.selector);
        new CommonsElection(token, "President", "desc", VOTING_DURATION, QUORUM_BPS, dupes, twoBios);
    }

    function testRejectsMismatchedBioArray() public {
        string[] memory twoNames = new string[](2);
        twoNames[0] = "A";
        twoNames[1] = "B";
        string[] memory oneBio = new string[](1);
        oneBio[0] = "only";

        vm.prank(alice);
        expectRevert(CommonsElection.InvalidCandidateCount.selector);
        new CommonsElection(
            token, "President", "desc", VOTING_DURATION, QUORUM_BPS, twoNames, oneBio
        );
    }

    // ----------------------------------------------------------------- balloting

    function testBallotUsesSnapshotWeight() public {
        CommonsElection e = _deployElection();

        // Move tokens after the snapshot; the ballot must still weigh 100.
        vm.prank(alice);
        token.transfer(dave, 90 ether);

        _vote(e, alice, 0);
        assertEq(e.getBallot(alice).weight, 100 ether);
        assertTrue(e.getBallot(alice).hasVoted);
        assertFalse(e.getBallot(alice).abstained);
        assertEq(e.getBallot(alice).candidateIndex, 0);
    }

    function testRejectsSecondBallotFromSameAddress() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0);

        vm.prank(alice);
        expectRevert(CommonsElection.AlreadyVoted.selector);
        e.castBallot(1, false);
    }

    function testRejectsBallotWithoutVotingPower() public {
        CommonsElection e = _deployElection();

        vm.prank(dave);
        expectRevert(CommonsElection.NoVotingPower.selector);
        e.castBallot(0, false);
    }

    function testRejectsOutOfRangeCandidate() public {
        CommonsElection e = _deployElection();

        vm.prank(alice);
        expectRevert(CommonsElection.InvalidChoice.selector);
        e.castBallot(3, false);
    }

    function testRejectsBallotAfterDeadline() public {
        CommonsElection e = _deployElection();
        _advancePast();

        vm.prank(alice);
        expectRevert(CommonsElection.VotingClosed.selector);
        e.castBallot(0, false);
    }

    function testTallyStaysSealedBeforeDeadline() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0);

        expectRevert(CommonsElection.ResultsSealed.selector);
        e.tally();

        expectRevert(CommonsElection.ResultsSealed.selector);
        e.getResults();
    }

    // ---------------------------------------------------------------- outcomes

    function testFinalizeCertifiesPluralityWinner() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 1); // 100
        _vote(e, bob, 0); // 60
        _vote(e, charlie, 2); // 40
        _advancePast();

        e.finalize();

        CommonsElection.Tally memory t = e.tally();
        assertTrue(t.finalized);
        assertTrue(t.quorumReached);
        assertFalse(t.tie);
        assertEq(t.winnerIndex, 1);
        assertEq(t.winningVotes, 100 ether);
        assertEq(t.validVotes, 200 ether);
        assertEq(t.abstainVotes, 0);
        // Regression: `Tally.quorumRequired` was declared but never assigned in `finalize()`,
        // so every consumer read 0. The UI rendered "160 / 0 CMNS" because of it.
        assertEq(t.quorumRequired, e.quorumRequired());
        assertEq(t.quorumRequired, 100 ether);

        (uint16 winnerIndex, bool certified) = e.winner();
        assertEq(winnerIndex, 1);
        assertTrue(certified);
        assertEq(uint256(e.state()), uint256(CommonsElection.ElectionState.Finalized));
    }

    function testTieForFirstCertifiesNoWinner() public {
        // Split 50/50 so two candidates tie on weight.
        CommonsElection e = _deployElection();
        _vote(e, alice, 0); // 100
        _vote(e, bob, 1); // 60
        _vote(e, charlie, 1); // 40 -> candidate 1 also has 100
        _advancePast();

        e.finalize();

        CommonsElection.Tally memory t = e.tally();
        assertTrue(t.finalized);
        assertTrue(t.quorumReached);
        assertTrue(t.tie);
        assertEq(t.winningVotes, 100 ether);

        (uint16 winnerIndex, bool certified) = e.winner();
        assertEq(winnerIndex, 0);
        assertFalse(certified);
        assertEq(uint256(e.state()), uint256(CommonsElection.ElectionState.Invalid));
    }

    function testAbstainCountsTowardQuorumButNotCandidate() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0); // 100
        _abstain(e, bob); // 60 abstain
        _advancePast();

        e.finalize();

        CommonsElection.Tally memory t = e.tally();
        assertTrue(t.quorumReached); // 100 + 60 = 160 >= 100
        assertEq(t.validVotes, 100 ether);
        assertEq(t.abstainVotes, 60 ether);
        assertEq(t.winnerIndex, 0);
        assertEq(t.winningVotes, 100 ether);
    }

    function testQuorumFailureMarksElectionInvalid() public {
        CommonsElection e = _deployElection();
        _vote(e, charlie, 0); // only 40 < 100 quorum
        _advancePast();

        e.finalize();

        CommonsElection.Tally memory t = e.tally();
        assertTrue(t.finalized);
        assertFalse(t.quorumReached);

        (, bool certified) = e.winner();
        assertFalse(certified);
        assertEq(uint256(e.state()), uint256(CommonsElection.ElectionState.Invalid));
    }

    function testNoValidVotesResolvesAsTieNotWinner() public {
        CommonsElection e = _deployElection();
        _abstain(e, alice);
        _abstain(e, bob);
        _abstain(e, charlie);
        _advancePast();

        e.finalize();

        CommonsElection.Tally memory t = e.tally();
        assertTrue(t.quorumReached);
        assertTrue(t.tie);
        assertEq(t.winningVotes, 0);

        (, bool certified) = e.winner();
        assertFalse(certified);
    }

    function testCannotFinalizeBeforeDeadline() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0);

        expectRevert(CommonsElection.ElectionNotOver.selector);
        e.finalize();
    }

    function testCannotFinalizeTwice() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0);
        _advancePast();
        e.finalize();

        expectRevert(CommonsElection.AlreadyFinalized.selector);
        e.finalize();
    }

    function testWinnerRevertsBeforeFinalize() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0);
        _advancePast();

        expectRevert(CommonsElection.NotFinalized.selector);
        e.winner();
    }

    function testFinalizeIsPermissionless() public {
        CommonsElection e = _deployElection();
        _vote(e, alice, 0);
        _advancePast();

        vm.prank(dave);
        e.finalize();
        assertTrue(e.tally().finalized);
    }
}
