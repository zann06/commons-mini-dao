// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { IVotes } from "@openzeppelin/contracts/governance/utils/IVotes.sol";
import { CommonsToken } from "../src/CommonsToken.sol";
import { CommonsGovernor } from "../src/CommonsGovernor.sol";
import { MockTreasury } from "../src/MockTreasury.sol";
import { TestBase } from "./utils/TestBase.sol";

contract CommonsGovernorTest is TestBase {
    CommonsToken internal token;
    CommonsGovernor internal governor;
    MockTreasury internal treasury;

    address internal constant ALICE = address(0xA11CE);
    address internal constant BOB = address(0xB0B);
    address internal constant CHARLIE = address(0xC4A11E);
    address internal constant DAVE = address(0xDA7E);

    uint256 internal constant ALICE_TOKENS = 100 ether;
    uint256 internal constant BOB_TOKENS = 60 ether;
    uint256 internal constant CHARLIE_TOKENS = 40 ether;
    uint256 internal constant TOTAL_TOKENS = 200 ether;
    uint256 internal constant QUORUM = 100 ether;
    uint256 internal constant VOTING_DURATION = 1 hours;
    uint256 internal constant EXECUTION_DELAY = 60;

    function setUp() public {
        vm.warp(1_000_000);
        vm.roll(10);

        token = new CommonsToken(address(this));
        token.mint(ALICE, ALICE_TOKENS);
        token.mint(BOB, BOB_TOKENS);
        token.mint(CHARLIE, CHARLIE_TOKENS);

        vm.prank(ALICE);
        token.delegate(ALICE);
        vm.prank(BOB);
        token.delegate(BOB);
        vm.prank(CHARLIE);
        token.delegate(CHARLIE);

        governor = _deployGovernor(5_000, 5_000, EXECUTION_DELAY, 60, 30 days);
        treasury = governor.treasury();
        vm.deal(address(treasury), 10 ether);

        // Proposal creation snapshots block.number - 1. Move one block so all
        // mint/delegation checkpoints are strictly in the past.
        vm.roll(11);
    }

    // ---------------------------------------------------------------------
    // Setup / configuration
    // ---------------------------------------------------------------------

    function testInitialConfiguration() public view {
        assertEq(token.name(), "COMMONS Governance Token");
        assertEq(token.symbol(), "CMNS");
        assertEq(token.totalSupply(), TOTAL_TOKENS);
        assertEq(token.balanceOf(ALICE), ALICE_TOKENS);
        assertEq(token.getVotes(ALICE), ALICE_TOKENS);

        assertEq(governor.daoName(), "COMMONS Demo DAO");
        assertEq(address(governor.token()), address(token));
        assertEq(address(governor.treasury()), address(treasury));
        assertEq(treasury.governor(), address(governor));
        assertEq(governor.quorumBps(), 5_000);
        assertEq(governor.approvalThresholdBps(), 5_000);
        assertEq(governor.executionDelay(), EXECUTION_DELAY);
        assertEq(governor.proposalCount(), 0);
    }

    function testConstructorValidation() public {
        string memory name = "COMMONS Demo DAO";
        string memory description = "A local-first demo DAO.";

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.EmptyName.selector));
        new CommonsGovernor("", description, IVotes(address(token)), 5_000, 5_000, 60, 60, 30 days);

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.InvalidQuorum.selector));
        new CommonsGovernor(name, description, IVotes(address(token)), 0, 5_000, 60, 60, 30 days);

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.InvalidQuorum.selector));
        new CommonsGovernor(
            name, description, IVotes(address(token)), 10_001, 5_000, 60, 60, 30 days
        );

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.InvalidThreshold.selector));
        new CommonsGovernor(name, description, IVotes(address(token)), 5_000, 0, 60, 60, 30 days);

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.InvalidExecutionDelay.selector));
        new CommonsGovernor(name, description, IVotes(address(token)), 5_000, 5_000, 0, 60, 30 days);

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.InvalidDuration.selector));
        new CommonsGovernor(name, description, IVotes(address(token)), 5_000, 5_000, 60, 0, 30 days);

        vm.expectRevert(abi.encodeWithSelector(CommonsGovernor.InvalidDuration.selector));
        new CommonsGovernor(name, description, IVotes(address(token)), 5_000, 5_000, 60, 120, 60);
    }

    // ---------------------------------------------------------------------
    // Proposal creation / snapshot
    // ---------------------------------------------------------------------

    function testCreateProposalCapturesSnapshotAndQuorum() public {
        uint256 id = _createSignalProposal();

        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        assertEq(proposal.id, 1);
        assertEq(proposal.proposer, ALICE);
        assertEq(proposal.snapshotBlock, 10);
        assertEq(proposal.startTime, uint64(block.timestamp));
        assertEq(proposal.endTime, uint64(block.timestamp + VOTING_DURATION));
        assertEq(proposal.quorumRequired, QUORUM);
        assertEq(proposal.approvalThresholdBps, 5_000);
        assertEq(proposal.forVotes, 0);
        assertEq(proposal.againstVotes, 0);
        assertEq(proposal.abstainVotes, 0);
        assertEq(proposal.queued, false);
        assertEq(proposal.executed, false);
        assertEq(governor.proposalCount(), 1);
        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Active));
    }

    function testProposalCreationRequiresVotingPower() public {
        vm.prank(DAVE);
        expectRevert(CommonsGovernor.ProposerHasNoVotes.selector);
        governor.createProposal(
            "No votes",
            "Dave has no governance tokens.",
            1 hours,
            CommonsGovernor.ActionType.Signal,
            address(0),
            0,
            ""
        );
    }

    function testProposalCreationValidation() public {
        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidTitle.selector);
        governor.createProposal(
            "", "Description", 1 hours, CommonsGovernor.ActionType.Signal, address(0), 0, ""
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidDescription.selector);
        governor.createProposal(
            "Title", "", 1 hours, CommonsGovernor.ActionType.Signal, address(0), 0, ""
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidVotingDuration.selector);
        governor.createProposal(
            "Title", "Description", 59, CommonsGovernor.ActionType.Signal, address(0), 0, ""
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidVotingDuration.selector);
        governor.createProposal(
            "Title", "Description", 31 days, CommonsGovernor.ActionType.Signal, address(0), 0, ""
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidAction.selector);
        governor.createProposal(
            "Title", "Description", 1 hours, CommonsGovernor.ActionType.Signal, BOB, 0, ""
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidRecipient.selector);
        governor.createProposal(
            "Title",
            "Description",
            1 hours,
            CommonsGovernor.ActionType.TreasuryGrant,
            address(0),
            1 ether,
            "Grant"
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidAmount.selector);
        governor.createProposal(
            "Title",
            "Description",
            1 hours,
            CommonsGovernor.ActionType.TreasuryGrant,
            BOB,
            0,
            "Grant"
        );

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.InvalidMemo.selector);
        governor.createProposal(
            "Title",
            "Description",
            1 hours,
            CommonsGovernor.ActionType.TreasuryGrant,
            BOB,
            1 ether,
            ""
        );
    }

    function testSnapshotVotingPowerIsHistorical() public {
        uint256 id = _createSignalProposal();
        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);

        // Move tokens after the snapshot but before voting.
        vm.roll(12);
        vm.prank(ALICE);
        token.transfer(DAVE, ALICE_TOKENS);

        assertEq(token.balanceOf(ALICE), 0);
        assertEq(token.getVotes(ALICE), 0);
        assertEq(token.getPastVotes(ALICE, proposal.snapshotBlock), ALICE_TOKENS);

        // Alice can still vote with her snapshot power.
        _vote(id, ALICE, CommonsGovernor.VoteType.For);
        assertEq(governor.getVoteReceipt(id, ALICE).weight, ALICE_TOKENS);

        // Dave holds the tokens now but has no snapshot power.
        vm.prank(DAVE);
        expectRevert(CommonsGovernor.NoVotingPower.selector);
        governor.castVote(id, CommonsGovernor.VoteType.For);

        _vote(id, BOB, CommonsGovernor.VoteType.Against);
        _vote(id, CHARLIE, CommonsGovernor.VoteType.Abstain);
        _endVoting(id);

        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Succeeded));
        assertEq(governor.getProposal(id).forVotes, ALICE_TOKENS);
    }

    function testTotalSupplySnapshotUnaffectedByLaterMint() public {
        uint256 id = _createSignalProposal();
        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);

        token.mint(DAVE, 1_000 ether);
        vm.roll(block.number + 1);

        assertEq(token.totalSupply(), TOTAL_TOKENS + 1_000 ether);
        assertEq(governor.getProposal(id).quorumRequired, proposal.quorumRequired);
        assertEq(token.getPastTotalSupply(proposal.snapshotBlock), TOTAL_TOKENS);
    }

    // ---------------------------------------------------------------------
    // Voting rules
    // ---------------------------------------------------------------------

    function testEachAddressVotesOnlyOnce() public {
        uint256 id = _createSignalProposal();
        _vote(id, ALICE, CommonsGovernor.VoteType.For);

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.AlreadyVoted.selector);
        governor.castVote(id, CommonsGovernor.VoteType.Against);

        assertEq(governor.getProposal(id).forVotes, ALICE_TOKENS);
        assertEq(governor.getProposal(id).againstVotes, 0);
    }

    function testVotingDeadlineBoundaries() public {
        uint256 id = _createSignalProposal();
        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);

        vm.warp(proposal.startTime - 1);
        vm.prank(ALICE);
        expectRevert(CommonsGovernor.VotingNotStarted.selector);
        governor.castVote(id, CommonsGovernor.VoteType.For);

        vm.warp(proposal.endTime - 1);
        _vote(id, BOB, CommonsGovernor.VoteType.For);
        assertEq(governor.getVoteReceipt(id, BOB).weight, BOB_TOKENS);

        vm.warp(proposal.endTime);
        vm.prank(CHARLIE);
        expectRevert(CommonsGovernor.VotingClosed.selector);
        governor.castVote(id, CommonsGovernor.VoteType.Abstain);
    }

    function testNonHolderCannotVote() public {
        uint256 id = _createSignalProposal();

        vm.prank(DAVE);
        expectRevert(CommonsGovernor.NoVotingPower.selector);
        governor.castVote(id, CommonsGovernor.VoteType.For);
    }

    function testVoteReceiptStoresSupportAndWeight() public {
        uint256 id = _createSignalProposal();
        _vote(id, BOB, CommonsGovernor.VoteType.Against);

        CommonsGovernor.VoteReceipt memory receipt = governor.getVoteReceipt(id, BOB);
        assertEq(receipt.hasVoted, true);
        assertEq(uint8(receipt.support), uint8(CommonsGovernor.VoteType.Against));
        assertEq(receipt.weight, BOB_TOKENS);
        assertEq(governor.hasVoted(id, BOB), true);
        assertEq(governor.hasVoted(id, ALICE), false);
    }

    // ---------------------------------------------------------------------
    // Quorum / approval / abstain
    // ---------------------------------------------------------------------

    function testQuorumExactBoundaryPasses() public {
        uint256 id = _createSignalProposal();
        _vote(id, ALICE, CommonsGovernor.VoteType.For);
        _endVoting(id);

        (
            bool quorumReached,
            bool approvalReached,
            uint256 participation,
            uint256 approvalBps,
            uint256 quorumRequired,
            CommonsGovernor.ProposalState currentState
        ) = governor.proposalOutcome(id);

        assertEq(participation, QUORUM);
        assertEq(quorumRequired, QUORUM);
        assertEq(quorumReached, true);
        assertEq(approvalReached, true);
        assertEq(approvalBps, 10_000);
        assertEq(uint8(currentState), uint8(CommonsGovernor.ProposalState.Succeeded));
    }

    function testQuorumNotMetIsDefeated() public {
        uint256 id = _createSignalProposal();
        _vote(id, BOB, CommonsGovernor.VoteType.For);
        _endVoting(id);

        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Defeated));

        expectRevert(CommonsGovernor.ProposalNotSucceeded.selector);
        governor.queue(id);
    }

    function testApprovalThresholdExactBoundaryPasses() public {
        // Give Bob 100 votes and Charlie 0 before the proposal snapshot.
        vm.prank(CHARLIE);
        token.transfer(BOB, CHARLIE_TOKENS);
        vm.roll(12);

        uint256 id = _createSignalProposal();
        _vote(id, ALICE, CommonsGovernor.VoteType.For);
        _vote(id, BOB, CommonsGovernor.VoteType.Against);
        _endVoting(id);

        // 100 For / 100 Against is exactly 50%, and the threshold is inclusive.
        assertEq(governor.getProposal(id).forVotes, 100 ether);
        assertEq(governor.getProposal(id).againstVotes, 100 ether);
        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Succeeded));
    }

    function testApprovalBelowThresholdIsDefeated() public {
        CommonsGovernor strictGovernor = _deployGovernor(5_000, 5_001, EXECUTION_DELAY, 60, 30 days);

        vm.prank(CHARLIE);
        token.transfer(BOB, CHARLIE_TOKENS);
        vm.roll(12);

        vm.prank(ALICE);
        uint256 id = strictGovernor.createProposal(
            "Strict threshold",
            "100 For / 100 Against is below 50.01%.",
            1 hours,
            CommonsGovernor.ActionType.Signal,
            address(0),
            0,
            ""
        );

        _voteOn(address(strictGovernor), id, ALICE, CommonsGovernor.VoteType.For);
        _voteOn(address(strictGovernor), id, BOB, CommonsGovernor.VoteType.Against);

        CommonsGovernor.Proposal memory proposal = strictGovernor.getProposal(id);
        vm.warp(proposal.endTime);

        assertEq(uint8(strictGovernor.state(id)), uint8(CommonsGovernor.ProposalState.Defeated));
    }

    function testAbstainCountsTowardQuorumButNotApproval() public {
        CommonsGovernor abstainGovernor =
            _deployGovernor(10_000, 5_500, EXECUTION_DELAY, 60, 30 days);

        vm.prank(ALICE);
        uint256 id = abstainGovernor.createProposal(
            "Abstain semantics",
            "Abstain must count toward quorum, not the approval denominator.",
            1 hours,
            CommonsGovernor.ActionType.Signal,
            address(0),
            0,
            ""
        );

        _voteOn(address(abstainGovernor), id, ALICE, CommonsGovernor.VoteType.For);
        _voteOn(address(abstainGovernor), id, BOB, CommonsGovernor.VoteType.Against);
        _voteOn(address(abstainGovernor), id, CHARLIE, CommonsGovernor.VoteType.Abstain);

        CommonsGovernor.Proposal memory proposal = abstainGovernor.getProposal(id);
        vm.warp(proposal.endTime);

        (
            bool quorumReached,
            bool approvalReached,
            uint256 participation,
            uint256 approvalBps,,
            CommonsGovernor.ProposalState currentState
        ) = abstainGovernor.proposalOutcome(id);

        // 200 participation exactly meets 100% quorum.
        assertEq(participation, TOTAL_TOKENS);
        assertEq(quorumReached, true);
        // 100 / (100 + 60) = 62.5%, which clears 55%. If abstain were in the
        // denominator this would be 50% and fail.
        assertEq(approvalBps, 6_250);
        assertEq(approvalReached, true);
        assertEq(uint8(currentState), uint8(CommonsGovernor.ProposalState.Succeeded));
    }

    function testZeroForAgainstIsDefeatedEvenWithQuorum() public {
        uint256 id = _createSignalProposal();
        _vote(id, ALICE, CommonsGovernor.VoteType.Abstain);
        _vote(id, BOB, CommonsGovernor.VoteType.Abstain);
        _vote(id, CHARLIE, CommonsGovernor.VoteType.Abstain);
        _endVoting(id);

        (
            bool quorumReached,
            bool approvalReached,
            uint256 participation,
            uint256 approvalBps,,
            CommonsGovernor.ProposalState currentState
        ) = governor.proposalOutcome(id);

        assertEq(participation, TOTAL_TOKENS);
        assertEq(quorumReached, true);
        assertEq(approvalBps, 0);
        assertEq(approvalReached, false);
        assertEq(uint8(currentState), uint8(CommonsGovernor.ProposalState.Defeated));
    }

    // ---------------------------------------------------------------------
    // Queue / execution
    // ---------------------------------------------------------------------

    function testSignalProposalExecutesOnce() public {
        uint256 id = _createSignalProposal();
        _voteAll(id);
        _endVoting(id);

        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Succeeded));
        governor.queue(id);
        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Queued));

        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        vm.warp(proposal.executeAfter);
        vm.prank(DAVE);
        governor.execute(id);

        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Executed));
        assertEq(governor.getProposal(id).executed, true);

        vm.prank(DAVE);
        expectRevert(CommonsGovernor.AlreadyExecuted.selector);
        governor.execute(id);
    }

    function testDefeatedProposalCannotBeQueuedOrExecuted() public {
        uint256 id = _createSignalProposal();
        _vote(id, BOB, CommonsGovernor.VoteType.For);
        _endVoting(id);

        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Defeated));

        expectRevert(CommonsGovernor.ProposalNotSucceeded.selector);
        governor.queue(id);

        expectRevert(CommonsGovernor.ProposalNotQueued.selector);
        governor.execute(id);
    }

    function testActiveProposalCannotBeQueued() public {
        uint256 id = _createSignalProposal();
        _voteAll(id);

        expectRevert(CommonsGovernor.ProposalNotSucceeded.selector);
        governor.queue(id);
    }

    function testQueueIsOnceOnly() public {
        uint256 id = _createSignalProposal();
        _voteAll(id);
        _endVoting(id);
        governor.queue(id);

        expectRevert(CommonsGovernor.ProposalNotSucceeded.selector);
        governor.queue(id);
    }

    function testExecutionDelayIsEnforced() public {
        uint256 id = _createSignalProposal();
        _voteAll(id);
        _endVoting(id);

        vm.prank(DAVE);
        governor.queue(id);
        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        assertEq(proposal.executeAfter, uint64(block.timestamp + EXECUTION_DELAY));

        vm.warp(proposal.executeAfter - 1);
        vm.prank(DAVE);
        expectRevert(CommonsGovernor.ExecutionTooEarly.selector);
        governor.execute(id);

        vm.warp(proposal.executeAfter);
        vm.prank(DAVE);
        governor.execute(id);
        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Executed));
    }

    function testQueueAndExecuteArePermissionless() public {
        uint256 id = _createSignalProposal();
        _voteAll(id);
        _endVoting(id);

        // Dave has no governance tokens and did not vote.
        vm.prank(DAVE);
        governor.queue(id);

        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        vm.warp(proposal.executeAfter);
        vm.prank(DAVE);
        governor.execute(id);

        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Executed));
    }

    function testExecuteWithoutQueueReverts() public {
        uint256 id = _createSignalProposal();
        _voteAll(id);
        _endVoting(id);

        expectRevert(CommonsGovernor.ProposalNotQueued.selector);
        governor.execute(id);
    }

    // ---------------------------------------------------------------------
    // Treasury actions
    // ---------------------------------------------------------------------

    function testTreasuryGrantTransfersEthAndRecordsGrant() public {
        uint256 id = _createGrantProposal(BOB, 0.5 ether, "Community garden seed grant");
        _voteAll(id);
        _endVoting(id);
        governor.queue(id);

        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        vm.warp(proposal.executeAfter);

        uint256 bobBefore = BOB.balance;
        uint256 treasuryBefore = address(treasury).balance;
        assertEq(treasuryBefore, 10 ether);

        vm.prank(DAVE);
        uint256 grantId = governor.execute(id);

        assertEq(grantId, 0);
        assertEq(BOB.balance, bobBefore + 0.5 ether);
        assertEq(address(treasury).balance, treasuryBefore - 0.5 ether);
        assertEq(treasury.grantCount(), 1);

        MockTreasury.Grant memory grant = treasury.getGrant(0);
        assertEq(grant.proposalId, id);
        assertEq(grant.recipient, BOB);
        assertEq(grant.amount, 0.5 ether);
        assertEq(grant.timestamp, uint64(block.timestamp));
        assertEq(grant.memo, "Community garden seed grant");
        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Executed));
    }

    function testTreasuryGrantInsufficientBalanceCanBeRetriedAfterFunding() public {
        uint256 id = _createGrantProposal(BOB, 20 ether, "Large demo grant");
        _voteAll(id);
        _endVoting(id);
        governor.queue(id);

        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        vm.warp(proposal.executeAfter);

        vm.prank(DAVE);
        expectRevert(MockTreasury.InsufficientBalance.selector);
        governor.execute(id);

        // The failed external call rolled back the executed flag.
        assertEq(governor.getProposal(id).executed, false);
        assertEq(uint8(governor.state(id)), uint8(CommonsGovernor.ProposalState.Queued));

        vm.deal(address(treasury), 30 ether);
        uint256 bobBefore = BOB.balance;
        vm.prank(DAVE);
        governor.execute(id);

        assertEq(BOB.balance, bobBefore + 20 ether);
        assertEq(address(treasury).balance, 10 ether);
        assertEq(governor.getProposal(id).executed, true);
    }

    function testTreasuryRejectsNonGovernor() public {
        vm.prank(DAVE);
        expectRevert(MockTreasury.NotGovernor.selector);
        treasury.executeGrant(1, payable(BOB), 1 ether, "Unauthorized");
    }

    function testTreasuryRejectsInvalidGrant() public {
        vm.prank(address(governor));
        expectRevert(MockTreasury.ZeroAddress.selector);
        treasury.executeGrant(1, payable(address(0)), 1 ether, "Zero recipient");

        vm.prank(address(governor));
        expectRevert(MockTreasury.ZeroAmount.selector);
        treasury.executeGrant(1, payable(BOB), 0, "Zero amount");

        vm.prank(address(governor));
        expectRevert(MockTreasury.InsufficientBalance.selector);
        treasury.executeGrant(1, payable(BOB), 100 ether, "Too much");
    }

    // ---------------------------------------------------------------------
    // Misc
    // ---------------------------------------------------------------------

    function testProposalNotFoundReverts() public {
        expectRevert(CommonsGovernor.ProposalNotFound.selector);
        governor.getProposal(99);

        expectRevert(CommonsGovernor.ProposalNotFound.selector);
        governor.state(99);

        vm.prank(ALICE);
        expectRevert(CommonsGovernor.ProposalNotFound.selector);
        governor.castVote(99, CommonsGovernor.VoteType.For);
    }

    // ---------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------

    function _deployGovernor(
        uint256 quorumBps_,
        uint256 approvalThresholdBps_,
        uint256 executionDelay_,
        uint256 minVotingDuration_,
        uint256 maxVotingDuration_
    ) internal returns (CommonsGovernor) {
        return new CommonsGovernor(
            "COMMONS Demo DAO",
            "A local-first demo DAO for testing proposal, snapshot voting, quorum, approval, and execution.",
            IVotes(address(token)),
            quorumBps_,
            approvalThresholdBps_,
            executionDelay_,
            minVotingDuration_,
            maxVotingDuration_
        );
    }

    function _createSignalProposal() internal returns (uint256) {
        return
            _createProposal(CommonsGovernor.ActionType.Signal, address(0), 0, "", VOTING_DURATION);
    }

    function _createGrantProposal(address recipient, uint256 amount, string memory memo)
        internal
        returns (uint256)
    {
        return _createProposal(
            CommonsGovernor.ActionType.TreasuryGrant, recipient, amount, memo, VOTING_DURATION
        );
    }

    function _createProposal(
        CommonsGovernor.ActionType actionType,
        address recipient,
        uint256 amount,
        string memory memo,
        uint256 duration
    ) internal returns (uint256 id) {
        vm.prank(ALICE);
        id = governor.createProposal(
            "Fund the community garden",
            "A demo proposal that exercises the full COMMONS governance lifecycle.",
            duration,
            actionType,
            recipient,
            amount,
            memo
        );
    }

    function _vote(uint256 id, address voter, CommonsGovernor.VoteType support) internal {
        vm.prank(voter);
        governor.castVote(id, support);
    }

    function _voteOn(
        address governorAddress,
        uint256 id,
        address voter,
        CommonsGovernor.VoteType support
    ) internal {
        vm.prank(voter);
        CommonsGovernor(governorAddress).castVote(id, support);
    }

    function _voteAll(uint256 id) internal {
        _vote(id, ALICE, CommonsGovernor.VoteType.For);
        _vote(id, BOB, CommonsGovernor.VoteType.Against);
        _vote(id, CHARLIE, CommonsGovernor.VoteType.Abstain);
    }

    function _endVoting(uint256 id) internal {
        CommonsGovernor.Proposal memory proposal = governor.getProposal(id);
        vm.warp(proposal.endTime);
    }
}
