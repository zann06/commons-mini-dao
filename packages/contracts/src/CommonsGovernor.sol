// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { IVotes } from "@openzeppelin/contracts/governance/utils/IVotes.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import { MockTreasury } from "./MockTreasury.sol";

/**
 * @title CommonsGovernor
 * @notice A deliberately small, local-first DAO governor.
 *
 * Voting rules:
 *  - Voting power is the voter's ERC20Votes checkpoint at `snapshotBlock` (block.number - 1
 *    at proposal creation). Transfers after the snapshot do not change a proposal's weights.
 *  - Quorum = total supply at the snapshot * quorumBps / 10_000.
 *  - Participation = For + Against + Abstain.
 *  - Approval = For / (For + Against); abstain counts toward quorum but not approval.
 *  - A proposal passes only after the deadline when quorum is met, the decisive denominator
 *    is non-zero, and approval >= approvalThresholdBps.
 *
 * Execution rules:
 *  - A succeeded proposal must be queued, then waits `executionDelay` seconds.
 *  - Any account may queue and execute. Execution is once-only.
 *  - The only value-moving action is a bounded ETH grant through the governor-owned
 *    MockTreasury. Arbitrary targets/calldata are intentionally unsupported.
 */
contract CommonsGovernor is ReentrancyGuard {
    enum ActionType {
        Signal,
        TreasuryGrant
    }

    enum VoteType {
        Against,
        For,
        Abstain
    }

    enum ProposalState {
        Active,
        Defeated,
        Succeeded,
        Queued,
        Executed
    }

    struct Proposal {
        uint256 id;
        address proposer;
        uint64 createdAt;
        uint64 startTime;
        uint64 endTime;
        uint64 snapshotBlock;
        uint64 executeAfter;
        ActionType actionType;
        bool queued;
        bool executed;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 abstainVotes;
        uint256 quorumRequired;
        uint256 approvalThresholdBps;
        address recipient;
        uint256 amount;
        string title;
        string description;
        string memo;
    }

    struct VoteReceipt {
        bool hasVoted;
        VoteType support;
        uint256 weight;
    }

    uint256 public constant BPS_DENOMINATOR = 10_000;
    uint256 public constant MAX_TITLE_BYTES = 160;
    uint256 public constant MAX_DESCRIPTION_BYTES = 6_000;
    uint256 public constant MAX_MEMO_BYTES = 280;
    uint256 public constant MAX_NAME_BYTES = 120;
    uint256 public constant MAX_DAO_DESCRIPTION_BYTES = 2_000;
    uint256 public constant MAX_EXECUTION_DELAY = 30 days;

    IVotes public immutable token;
    MockTreasury public immutable treasury;

    uint256 public immutable quorumBps;
    uint256 public immutable approvalThresholdBps;
    uint256 public immutable executionDelay;
    uint256 public immutable minVotingDuration;
    uint256 public immutable maxVotingDuration;

    string public daoName;
    string public daoDescription;
    uint256 public proposalCount;

    mapping(uint256 proposalId => Proposal) private _proposals;
    mapping(uint256 proposalId => mapping(address voter => VoteReceipt)) private _receipts;

    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        string title,
        ActionType actionType,
        uint64 snapshotBlock,
        uint64 startTime,
        uint64 endTime,
        uint256 quorumRequired,
        uint256 approvalThresholdBps
    );
    event VoteCast(
        uint256 indexed proposalId, address indexed voter, VoteType support, uint256 weight
    );
    event ProposalQueued(uint256 indexed proposalId, uint64 executeAfter);
    event ProposalExecuted(
        uint256 indexed proposalId, address indexed executor, ActionType actionType, uint256 grantId
    );

    error InvalidToken();
    error EmptyName();
    error NameTooLong();
    error EmptyDaoDescription();
    error DaoDescriptionTooLong();
    error InvalidQuorum();
    error InvalidThreshold();
    error InvalidExecutionDelay();
    error InvalidDuration();
    error ProposerHasNoVotes();
    error InvalidTitle();
    error InvalidDescription();
    error InvalidVotingDuration();
    error InvalidSnapshot();
    error EmptySnapshot();
    error InvalidAction();
    error InvalidRecipient();
    error InvalidAmount();
    error InvalidMemo();
    error ProposalNotFound();
    error VotingNotStarted();
    error VotingClosed();
    error AlreadyVoted();
    error NoVotingPower();
    error ProposalNotSucceeded();
    error ProposalNotQueued();
    error AlreadyExecuted();
    error ExecutionTooEarly();

    constructor(
        string memory daoName_,
        string memory daoDescription_,
        IVotes token_,
        uint256 quorumBps_,
        uint256 approvalThresholdBps_,
        uint256 executionDelay_,
        uint256 minVotingDuration_,
        uint256 maxVotingDuration_
    ) {
        if (address(token_) == address(0)) revert InvalidToken();
        if (bytes(daoName_).length == 0) revert EmptyName();
        if (bytes(daoName_).length > MAX_NAME_BYTES) revert NameTooLong();
        if (bytes(daoDescription_).length == 0) revert EmptyDaoDescription();
        if (bytes(daoDescription_).length > MAX_DAO_DESCRIPTION_BYTES) {
            revert DaoDescriptionTooLong();
        }
        if (quorumBps_ == 0 || quorumBps_ > BPS_DENOMINATOR) revert InvalidQuorum();
        if (approvalThresholdBps_ == 0 || approvalThresholdBps_ > BPS_DENOMINATOR) {
            revert InvalidThreshold();
        }
        if (executionDelay_ == 0 || executionDelay_ > MAX_EXECUTION_DELAY) {
            revert InvalidExecutionDelay();
        }
        if (
            minVotingDuration_ == 0 || maxVotingDuration_ < minVotingDuration_
                || maxVotingDuration_ > 365 days
        ) revert InvalidDuration();

        daoName = daoName_;
        daoDescription = daoDescription_;
        token = token_;
        quorumBps = quorumBps_;
        approvalThresholdBps = approvalThresholdBps_;
        executionDelay = executionDelay_;
        minVotingDuration = minVotingDuration_;
        maxVotingDuration = maxVotingDuration_;

        // The governor is the treasury's immutable governor. No admin or owner can move funds.
        treasury = new MockTreasury(address(this));
    }

    /**
     * @notice Create a proposal. The caller must have active governance votes.
     * @dev The snapshot is the immediately previous block. A proposal cannot use a snapshot
     *      with zero total supply.
     */
    function createProposal(
        string calldata title,
        string calldata description,
        uint256 votingDuration,
        ActionType actionType,
        address recipient,
        uint256 amount,
        string calldata memo
    ) external returns (uint256 proposalId) {
        if (token.getVotes(msg.sender) == 0) revert ProposerHasNoVotes();
        if (bytes(title).length == 0 || bytes(title).length > MAX_TITLE_BYTES) {
            revert InvalidTitle();
        }
        if (bytes(description).length == 0 || bytes(description).length > MAX_DESCRIPTION_BYTES) {
            revert InvalidDescription();
        }
        if (votingDuration < minVotingDuration || votingDuration > maxVotingDuration) {
            revert InvalidVotingDuration();
        }
        if (block.number == 0) revert InvalidSnapshot();

        uint256 snapshotBlock_ = block.number - 1;
        uint256 supplyAtSnapshot = token.getPastTotalSupply(snapshotBlock_);
        if (supplyAtSnapshot == 0) revert EmptySnapshot();

        _validateAction(actionType, recipient, amount, memo);

        uint256 quorumRequired_ = (supplyAtSnapshot * quorumBps) / BPS_DENOMINATOR;
        if (quorumRequired_ == 0) quorumRequired_ = 1;

        proposalId = ++proposalCount;
        uint64 createdAt = uint64(block.timestamp);
        uint64 endTime = uint64(block.timestamp + votingDuration);

        _proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            createdAt: createdAt,
            startTime: createdAt,
            endTime: endTime,
            snapshotBlock: uint64(snapshotBlock_),
            executeAfter: 0,
            actionType: actionType,
            queued: false,
            executed: false,
            forVotes: 0,
            againstVotes: 0,
            abstainVotes: 0,
            quorumRequired: quorumRequired_,
            approvalThresholdBps: approvalThresholdBps,
            recipient: recipient,
            amount: amount,
            title: title,
            description: description,
            memo: memo
        });

        emit ProposalCreated(
            proposalId,
            msg.sender,
            title,
            actionType,
            uint64(snapshotBlock_),
            createdAt,
            endTime,
            quorumRequired_,
            approvalThresholdBps
        );
    }

    /**
     * @notice Cast one binding vote. Voting closes exactly at `endTime` (exclusive).
     */
    function castVote(uint256 proposalId, VoteType support) external nonReentrant {
        Proposal storage proposal = _getProposal(proposalId);

        if (block.timestamp < proposal.startTime) revert VotingNotStarted();
        if (block.timestamp >= proposal.endTime) revert VotingClosed();

        VoteReceipt storage receipt = _receipts[proposalId][msg.sender];
        if (receipt.hasVoted) revert AlreadyVoted();

        uint256 weight = token.getPastVotes(msg.sender, proposal.snapshotBlock);
        if (weight == 0) revert NoVotingPower();

        // Checks-effects-interactions: record the vote before any state accounting.
        receipt.hasVoted = true;
        receipt.support = support;
        receipt.weight = weight;

        if (support == VoteType.For) {
            proposal.forVotes += weight;
        } else if (support == VoteType.Against) {
            proposal.againstVotes += weight;
        } else {
            proposal.abstainVotes += weight;
        }

        emit VoteCast(proposalId, msg.sender, support, weight);
    }

    /**
     * @notice Queue a succeeded proposal and start its execution delay. Permissionless.
     */
    function queue(uint256 proposalId) external {
        Proposal storage proposal = _getProposal(proposalId);
        if (state(proposalId) != ProposalState.Succeeded) revert ProposalNotSucceeded();

        proposal.queued = true;
        proposal.executeAfter = uint64(block.timestamp + executionDelay);

        emit ProposalQueued(proposalId, proposal.executeAfter);
    }

    /**
     * @notice Execute a queued proposal after its delay. Permissionless and once-only.
     * @return grantId Treasury grant id for TreasuryGrant proposals; 0 for signals.
     */
    function execute(uint256 proposalId) external nonReentrant returns (uint256 grantId) {
        Proposal storage proposal = _getProposal(proposalId);
        if (!proposal.queued) revert ProposalNotQueued();
        if (proposal.executed) revert AlreadyExecuted();
        if (block.timestamp < proposal.executeAfter) revert ExecutionTooEarly();
        if (!_isSucceeded(proposal)) revert ProposalNotSucceeded();

        // Mark executed before the external call. Reverts roll this back atomically.
        proposal.executed = true;

        if (proposal.actionType == ActionType.TreasuryGrant) {
            grantId = treasury.executeGrant(
                proposalId, payable(proposal.recipient), proposal.amount, proposal.memo
            );
        }

        emit ProposalExecuted(proposalId, msg.sender, proposal.actionType, grantId);
    }

    function state(uint256 proposalId) public view returns (ProposalState) {
        Proposal storage proposal = _getProposal(proposalId);
        if (proposal.executed) return ProposalState.Executed;
        if (proposal.queued) return ProposalState.Queued;
        if (block.timestamp < proposal.endTime) return ProposalState.Active;
        if (_isSucceeded(proposal)) return ProposalState.Succeeded;
        return ProposalState.Defeated;
    }

    /**
     * @notice Outcome details used by the UI, all derived from contract state.
     */
    function proposalOutcome(uint256 proposalId)
        external
        view
        returns (
            bool quorumReached,
            bool approvalReached,
            uint256 participation,
            uint256 approvalBps,
            uint256 quorumRequired,
            ProposalState currentState
        )
    {
        Proposal storage proposal = _getProposal(proposalId);
        participation = proposal.forVotes + proposal.againstVotes + proposal.abstainVotes;
        quorumReached = participation >= proposal.quorumRequired;
        quorumRequired = proposal.quorumRequired;

        uint256 decisive = proposal.forVotes + proposal.againstVotes;
        if (decisive > 0) {
            approvalBps = (proposal.forVotes * BPS_DENOMINATOR) / decisive;
            approvalReached =
                proposal.forVotes * BPS_DENOMINATOR >= decisive * proposal.approvalThresholdBps;
        }

        currentState = state(proposalId);
    }

    function getProposal(uint256 proposalId) external view returns (Proposal memory) {
        return _getProposal(proposalId);
    }

    function getVoteReceipt(uint256 proposalId, address voter)
        external
        view
        returns (VoteReceipt memory)
    {
        return _receipts[proposalId][voter];
    }

    function hasVoted(uint256 proposalId, address voter) external view returns (bool) {
        return _receipts[proposalId][voter].hasVoted;
    }

    function _getProposal(uint256 proposalId) private view returns (Proposal storage) {
        if (proposalId == 0 || proposalId > proposalCount) revert ProposalNotFound();
        return _proposals[proposalId];
    }

    function _isSucceeded(Proposal storage proposal) private view returns (bool) {
        uint256 participation = proposal.forVotes + proposal.againstVotes + proposal.abstainVotes;
        if (participation < proposal.quorumRequired) return false;

        uint256 decisive = proposal.forVotes + proposal.againstVotes;
        if (decisive == 0) return false;

        return proposal.forVotes * BPS_DENOMINATOR >= decisive * proposal.approvalThresholdBps;
    }

    function _validateAction(
        ActionType actionType,
        address recipient,
        uint256 amount,
        string calldata memo
    ) private pure {
        if (bytes(memo).length > MAX_MEMO_BYTES) revert InvalidMemo();

        if (actionType == ActionType.Signal) {
            if (recipient != address(0) || amount != 0) revert InvalidAction();
        } else if (actionType == ActionType.TreasuryGrant) {
            if (recipient == address(0)) revert InvalidRecipient();
            if (amount == 0) revert InvalidAmount();
            if (bytes(memo).length == 0) revert InvalidMemo();
        } else {
            revert InvalidAction();
        }
    }
}
