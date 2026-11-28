// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { IVotes } from "@openzeppelin/contracts/governance/utils/IVotes.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title CommonsElection
 * @notice Token-weighted plurality election for a single office, e.g. "President of the
 *         Student Body". One address casts one ballot for exactly one candidate.
 *
 * Rules:
 *  - Eligibility and weight come from the token checkpoint at `snapshotBlock`
 *    (block.number - 1 at creation). Later transfers cannot change this election.
 *  - A ballot is either a candidate index or an explicit abstention.
 *  - Quorum = total supply at the snapshot * quorumBps / 10_000, measured over
 *    (valid votes + abstentions). Abstentions count toward quorum but never toward a
 *    candidate's total.
 *  - The winner is the candidate with the strictly greatest weight. If two or more
 *    candidates tie for first place, the election resolves to a tie and certifies no
 *    winner. There is no admin override and no second round.
 *  - Tally totals stay hidden until the deadline, so partial results cannot influence
 *    later voters. `tally` reverts with `ResultsSealed` before `endTime`.
 *  - Any account may finalize once the deadline has passed. Finalization is once-only.
 */
contract CommonsElection is ReentrancyGuard {
    enum ElectionState {
        Active,
        Finalized,
        Invalid
    }

    struct Candidate {
        string name;
        string bio;
        uint256 votes;
    }

    struct Ballot {
        bool hasVoted;
        bool abstained;
        uint16 candidateIndex;
        uint256 weight;
    }

    struct Tally {
        bool finalized;
        bool quorumReached;
        bool tie;
        uint16 winnerIndex;
        uint256 validVotes;
        uint256 abstainVotes;
        uint256 quorumRequired;
        uint256 winningVotes;
    }

    uint256 public constant BPS_DENOMINATOR = 10_000;
    uint256 public constant MAX_TITLE_BYTES = 160;
    uint256 public constant MAX_DESCRIPTION_BYTES = 4_000;
    uint256 public constant MAX_CANDIDATE_NAME_BYTES = 80;
    uint256 public constant MAX_CANDIDATE_BIO_BYTES = 400;
    uint256 public constant MAX_CANDIDATES = 32;

    IVotes public immutable token;
    address public immutable creator;

    uint64 public immutable createdAt;
    uint64 public immutable startTime;
    uint64 public immutable endTime;
    uint64 public immutable snapshotBlock;
    uint256 public immutable quorumBps;
    uint256 public immutable quorumRequired;

    string public title;
    string public description;

    Candidate[] private _candidates;
    mapping(address voter => Ballot) private _ballots;
    Tally private _tally;

    event ElectionCreated(
        address indexed creator,
        string title,
        uint64 snapshotBlock,
        uint64 startTime,
        uint64 endTime,
        uint256 quorumRequired,
        uint256 candidateCount
    );
    event CandidateRegistered(uint16 indexed candidateIndex, string name);
    event BallotCast(address indexed voter, bool abstained, uint16 candidateIndex, uint256 weight);
    event ElectionFinalized(
        bool quorumReached,
        bool tie,
        uint16 winnerIndex,
        uint256 winningVotes,
        uint256 validVotes,
        uint256 abstainVotes
    );

    error InvalidToken();
    error InvalidTitle();
    error InvalidDescription();
    error InvalidDuration();
    error InvalidQuorum();
    error InvalidCandidateCount();
    error InvalidCandidateName();
    error InvalidCandidateBio();
    error DuplicateCandidate();
    error InvalidSnapshot();
    error EmptySnapshot();
    error ProposerHasNoVotes();
    error VotingNotStarted();
    error VotingClosed();
    error AlreadyVoted();
    error NoVotingPower();
    error InvalidChoice();
    error ResultsSealed();
    error AlreadyFinalized();
    error ElectionNotOver();
    error NotFinalized();

    constructor(
        IVotes token_,
        string memory title_,
        string memory description_,
        uint256 votingDuration_,
        uint256 quorumBps_,
        string[] memory candidateNames_,
        string[] memory candidateBios_
    ) {
        if (address(token_) == address(0)) revert InvalidToken();
        if (bytes(title_).length == 0 || bytes(title_).length > MAX_TITLE_BYTES) {
            revert InvalidTitle();
        }
        if (bytes(description_).length == 0 || bytes(description_).length > MAX_DESCRIPTION_BYTES) {
            revert InvalidDescription();
        }
        if (votingDuration_ == 0 || votingDuration_ > 365 days) revert InvalidDuration();
        if (quorumBps_ == 0 || quorumBps_ > BPS_DENOMINATOR) revert InvalidQuorum();

        uint256 count = candidateNames_.length;
        if (count < 2 || count > MAX_CANDIDATES) revert InvalidCandidateCount();
        if (candidateBios_.length != count) revert InvalidCandidateCount();

        // The creator must hold governance power so spam elections cost a real stake.
        if (token_.getVotes(msg.sender) == 0) revert ProposerHasNoVotes();
        if (block.number == 0) revert InvalidSnapshot();

        uint256 snapshot = block.number - 1;
        uint256 supplyAtSnapshot = token_.getPastTotalSupply(snapshot);
        if (supplyAtSnapshot == 0) revert EmptySnapshot();

        token = token_;
        creator = msg.sender;
        createdAt = uint64(block.timestamp);
        startTime = uint64(block.timestamp);
        endTime = uint64(block.timestamp + votingDuration_);
        snapshotBlock = uint64(snapshot);
        quorumBps = quorumBps_;

        uint256 required = (supplyAtSnapshot * quorumBps_) / BPS_DENOMINATOR;
        quorumRequired = required == 0 ? 1 : required;

        title = title_;
        description = description_;

        for (uint256 index = 0; index < count; index += 1) {
            string memory name = candidateNames_[index];
            string memory bio = candidateBios_[index];

            if (bytes(name).length == 0 || bytes(name).length > MAX_CANDIDATE_NAME_BYTES) {
                revert InvalidCandidateName();
            }
            if (bytes(bio).length > MAX_CANDIDATE_BIO_BYTES) revert InvalidCandidateBio();

            // O(n^2) duplicate check. n is capped at MAX_CANDIDATES, so this is cheap and
            // it prevents two identical names from being indistinguishable in the UI.
            for (uint256 previous = 0; previous < index; previous += 1) {
                if (keccak256(bytes(_candidates[previous].name)) == keccak256(bytes(name))) {
                    revert DuplicateCandidate();
                }
            }

            _candidates.push(Candidate({ name: name, bio: bio, votes: 0 }));
            emit CandidateRegistered(uint16(index), name);
        }

        emit ElectionCreated(
            msg.sender,
            title_,
            uint64(snapshot),
            uint64(block.timestamp),
            uint64(block.timestamp + votingDuration_),
            quorumRequired,
            count
        );
    }

    /**
     * @notice Cast one ballot. `candidateIndex` is ignored when `abstain` is true.
     * @dev Voting closes exactly at `endTime` (exclusive), matching the governor.
     */
    function castBallot(uint16 candidateIndex, bool abstain) external nonReentrant {
        if (block.timestamp < startTime) revert VotingNotStarted();
        if (block.timestamp >= endTime) revert VotingClosed();

        Ballot storage ballot = _ballots[msg.sender];
        if (ballot.hasVoted) revert AlreadyVoted();

        uint256 candidateCount = _candidates.length;
        if (!abstain && candidateIndex >= candidateCount) revert InvalidChoice();

        uint256 weight = token.getPastVotes(msg.sender, snapshotBlock);
        if (weight == 0) revert NoVotingPower();

        // Checks-effects-interactions: write the ballot before touching tallies.
        ballot.hasVoted = true;
        ballot.abstained = abstain;
        ballot.candidateIndex = abstain ? 0 : candidateIndex;
        ballot.weight = weight;

        if (abstain) {
            _tally.abstainVotes += weight;
        } else {
            _tally.validVotes += weight;
            _candidates[candidateIndex].votes += weight;
        }

        emit BallotCast(msg.sender, abstain, abstain ? 0 : candidateIndex, weight);
    }

    /**
     * @notice Finalize the election after the deadline. Permissionless and once-only.
     * @dev A tie for first place certifies no winner; the election is still finalized.
     */
    function finalize() external nonReentrant {
        if (block.timestamp < endTime) revert ElectionNotOver();
        if (_tally.finalized) revert AlreadyFinalized();

        uint256 participation = _tally.validVotes + _tally.abstainVotes;
        bool quorumReached = participation >= quorumRequired;

        uint16 winnerIndex;
        uint256 winningVotes;
        bool tie;

        if (quorumReached) {
            uint256 count = _candidates.length;
            uint256 topVotes;
            uint256 leaders;

            for (uint256 index = 0; index < count; index += 1) {
                uint256 votes = _candidates[index].votes;
                if (votes > topVotes) {
                    topVotes = votes;
                    leaders = 1;
                } else if (votes == topVotes) {
                    leaders += 1;
                }
            }

            // With no valid votes at all every candidate has 0, so `leaders` counts all of
            // them and the election correctly resolves as a tie with no winner.
            if (leaders == 1 && topVotes > 0) {
                for (uint256 index = 0; index < count; index += 1) {
                    if (_candidates[index].votes == topVotes) {
                        winnerIndex = uint16(index);
                        winningVotes = topVotes;
                        break;
                    }
                }
            } else {
                tie = true;
                winningVotes = topVotes;
            }
        }

        _tally.finalized = true;
        _tally.quorumReached = quorumReached;
        _tally.tie = tie;
        _tally.winnerIndex = winnerIndex;
        _tally.quorumRequired = quorumRequired;
        _tally.winningVotes = winningVotes;

        emit ElectionFinalized(
            quorumReached, tie, winnerIndex, winningVotes, _tally.validVotes, _tally.abstainVotes
        );
    }

    /**
     * @notice Read the tally. Reverts before the deadline so partial results stay sealed.
     */
    function tally() external view returns (Tally memory) {
        if (block.timestamp < endTime) revert ResultsSealed();
        return _tally;
    }

    /**
     * @notice Winner index and whether the result is certified. Reverts until finalized.
     */
    function winner() external view returns (uint16 candidateIndex, bool certified) {
        if (!_tally.finalized) revert NotFinalized();
        return (_tally.winnerIndex, _tally.quorumReached && !_tally.tie);
    }

    function state() external view returns (ElectionState) {
        if (!_tally.finalized) return ElectionState.Active;
        if (!_tally.quorumReached || _tally.tie) return ElectionState.Invalid;
        return ElectionState.Finalized;
    }

    function candidateCount() external view returns (uint256) {
        return _candidates.length;
    }

    function getCandidate(uint256 index) external view returns (Candidate memory) {
        if (index >= _candidates.length) revert InvalidChoice();
        return _candidates[index];
    }

    /**
     * @notice Candidates with their live totals. Reverts before the deadline.
     */
    function getResults() external view returns (Candidate[] memory) {
        if (block.timestamp < endTime) revert ResultsSealed();
        return _candidates;
    }

    function getBallot(address voter) external view returns (Ballot memory) {
        return _ballots[voter];
    }

    function hasVoted(address voter) external view returns (bool) {
        return _ballots[voter].hasVoted;
    }
}
