// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { ERC20Votes } from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import { EIP712 } from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CommonsToken
 * @notice ERC20Votes-compatible governance token used by the COMMONS local demo.
 * @dev Minting is intentionally owner-gated for local seeding. The deployment script
 *      renounces ownership after seeding, making the demo supply fixed. This contract is
 *      not intended for production token issuance without an explicit issuance policy.
 */
contract CommonsToken is ERC20, ERC20Votes, Ownable {
    error ZeroAddress();

    constructor(address initialOwner)
        ERC20("COMMONS Governance Token", "CMNS")
        EIP712("COMMONS Governance Token", "1")
        Ownable(initialOwner)
    {
        if (initialOwner == address(0)) {
            revert ZeroAddress();
        }
    }

    /**
     * @notice Mint demo governance tokens. Only the owner (the local deployer) may call.
     * @dev Ownership is renounced by scripts/deploy-local.mjs after deterministic seeding.
     */
    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        _mint(to, amount);
    }

    function _update(address from, address to, uint256 value) internal override(ERC20, ERC20Votes) {
        super._update(from, to, value);
    }
}
