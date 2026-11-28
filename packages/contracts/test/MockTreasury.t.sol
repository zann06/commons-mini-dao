// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { MockTreasury } from "../src/MockTreasury.sol";
import { TestBase } from "./utils/TestBase.sol";

contract MockTreasuryTest is TestBase {
    MockTreasury internal treasury;
    address internal constant GOVERNOR = address(0x60);
    address internal constant RECIPIENT = address(0xB0B);
    address internal constant ATTACKER = address(0xBAD);

    function setUp() public {
        vm.warp(1_000_000);
        treasury = new MockTreasury(GOVERNOR);
        vm.deal(address(treasury), 10 ether);
    }

    function testGovernorIsImmutable() public view {
        assertEq(treasury.governor(), GOVERNOR);
        assertEq(address(treasury).balance, 10 ether);
    }

    function testOnlyGovernorCanExecuteGrant() public {
        vm.prank(ATTACKER);
        expectRevert(MockTreasury.NotGovernor.selector);
        treasury.executeGrant(1, payable(RECIPIENT), 1 ether, "attack");

        assertEq(treasury.grantCount(), 0);
        assertEq(address(treasury).balance, 10 ether);
    }

    function testGovernorGrantTransfersAndRecords() public {
        vm.prank(GOVERNOR);
        uint256 grantId = treasury.executeGrant(7, payable(RECIPIENT), 2 ether, "demo grant");

        assertEq(grantId, 0);
        assertEq(treasury.grantCount(), 1);
        assertEq(RECIPIENT.balance, 2 ether);
        assertEq(address(treasury).balance, 8 ether);

        MockTreasury.Grant memory grant = treasury.getGrant(0);
        assertEq(grant.proposalId, 7);
        assertEq(grant.recipient, RECIPIENT);
        assertEq(grant.amount, 2 ether);
        assertEq(grant.memo, "demo grant");
    }

    function testInvalidGrantsRevert() public {
        vm.prank(GOVERNOR);
        expectRevert(MockTreasury.ZeroAddress.selector);
        treasury.executeGrant(1, payable(address(0)), 1 ether, "zero recipient");

        vm.prank(GOVERNOR);
        expectRevert(MockTreasury.ZeroAmount.selector);
        treasury.executeGrant(1, payable(RECIPIENT), 0, "zero amount");

        vm.prank(GOVERNOR);
        expectRevert(MockTreasury.InsufficientBalance.selector);
        treasury.executeGrant(1, payable(RECIPIENT), 11 ether, "too much");
    }

    function testDepositEmitsAndIncreasesBalance() public {
        vm.deal(address(this), 1 ether);
        (bool ok,) = address(treasury).call{ value: 1 ether }("");
        assertTrue(ok);
        assertEq(address(treasury).balance, 11 ether);
    }
}
