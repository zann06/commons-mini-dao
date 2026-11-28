// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MockTreasury
 * @notice Local/test-only ETH treasury. The only caller allowed to move funds is the
 *         CommonsGovernor that deploys this contract. It cannot execute arbitrary calldata.
 * @dev This contract holds test ETH on Anvil only. Never fund it on a public network.
 */
contract MockTreasury is ReentrancyGuard {
    struct Grant {
        uint256 proposalId;
        address recipient;
        uint256 amount;
        uint64 timestamp;
        string memo;
    }

    address public immutable governor;
    uint256 public grantCount;

    mapping(uint256 grantId => Grant) private _grants;

    event Deposit(address indexed from, uint256 amount);
    event GrantExecuted(
        uint256 indexed proposalId,
        uint256 indexed grantId,
        address indexed recipient,
        uint256 amount,
        string memo
    );

    error NotGovernor();
    error ZeroAddress();
    error ZeroAmount();
    error InsufficientBalance();
    error TransferFailed();

    constructor(address governor_) {
        if (governor_ == address(0)) revert ZeroAddress();
        governor = governor_;
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    /**
     * @notice Execute a governance-approved grant. Called by the governor during execution.
     * @dev Effects are recorded before the external call; ReentrancyGuard adds defense in depth.
     */
    function executeGrant(
        uint256 proposalId,
        address payable recipient,
        uint256 amount,
        string calldata memo
    ) external nonReentrant returns (uint256 grantId) {
        if (msg.sender != governor) revert NotGovernor();
        if (recipient == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (address(this).balance < amount) revert InsufficientBalance();

        grantId = grantCount;
        grantCount = grantId + 1;
        _grants[grantId] = Grant({
            proposalId: proposalId,
            recipient: recipient,
            amount: amount,
            timestamp: uint64(block.timestamp),
            memo: memo
        });

        (bool ok,) = recipient.call{ value: amount }("");
        if (!ok) revert TransferFailed();

        emit GrantExecuted(proposalId, grantId, recipient, amount, memo);
    }

    function getGrant(uint256 grantId) external view returns (Grant memory) {
        return _grants[grantId];
    }

    function balance() external view returns (uint256) {
        return address(this).balance;
    }
}
