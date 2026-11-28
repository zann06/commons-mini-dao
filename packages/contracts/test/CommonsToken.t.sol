// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { CommonsToken } from "../src/CommonsToken.sol";
import { TestBase } from "./utils/TestBase.sol";

contract CommonsTokenTest is TestBase {
    CommonsToken internal token;
    address internal constant ALICE = address(0xA11CE);
    address internal constant BOB = address(0xB0B);
    address internal constant DAVE = address(0xDA7E);

    function setUp() public {
        vm.warp(1_000_000);
        vm.roll(10);
        token = new CommonsToken(address(this));
    }

    function testMintAndTotalSupply() public {
        token.mint(ALICE, 100 ether);
        token.mint(BOB, 60 ether);

        assertEq(token.totalSupply(), 160 ether);
        assertEq(token.balanceOf(ALICE), 100 ether);
        assertEq(token.decimals(), 18);
    }

    function testMintOnlyOwner() public {
        vm.prank(DAVE);
        vm.expectRevert();
        token.mint(DAVE, 1 ether);
    }

    function testDelegationCreatesCheckpoints() public {
        token.mint(ALICE, 100 ether);

        // Holding tokens is not enough; ERC20Votes requires delegation.
        assertEq(token.getVotes(ALICE), 0);

        vm.prank(ALICE);
        token.delegate(ALICE);
        assertEq(token.getVotes(ALICE), 100 ether);

        vm.roll(11);
        assertEq(token.getPastVotes(ALICE, 10), 100 ether);
    }

    function testHistoricalVotesDoNotChangeAfterTransfer() public {
        token.mint(ALICE, 100 ether);
        vm.prank(ALICE);
        token.delegate(ALICE);

        vm.roll(11);
        vm.prank(DAVE);
        token.delegate(DAVE);
        vm.prank(ALICE);
        token.transfer(DAVE, 40 ether);

        vm.roll(12);
        assertEq(token.balanceOf(ALICE), 60 ether);
        assertEq(token.getVotes(ALICE), 60 ether);
        // Block 10 checkpoint is unchanged.
        assertEq(token.getPastVotes(ALICE, 10), 100 ether);
        assertEq(token.getPastVotes(DAVE, 10), 0);
        assertEq(token.getPastVotes(DAVE, 11), 40 ether);
    }

    function testSelfDelegationAfterTransferUpdatesCurrentVotes() public {
        token.mint(ALICE, 100 ether);
        vm.prank(ALICE);
        token.delegate(ALICE);

        vm.roll(11);
        vm.prank(ALICE);
        token.transfer(DAVE, 100 ether);

        assertEq(token.getVotes(ALICE), 0);
        assertEq(token.getVotes(DAVE), 0);

        vm.prank(DAVE);
        token.delegate(DAVE);
        assertEq(token.getVotes(DAVE), 100 ether);
        assertEq(token.getPastVotes(DAVE, 10), 0);
    }

    function testRenouncedOwnershipPreventsMint() public {
        token.mint(ALICE, 100 ether);
        token.renounceOwnership();

        vm.expectRevert();
        token.mint(BOB, 1 ether);
    }

    function testZeroAddressMintRejected() public {
        expectRevert(CommonsToken.ZeroAddress.selector);
        token.mint(address(0), 1 ether);
    }

    function testPermitDomainNameMatchesToken() public view {
        assertEq(token.name(), "COMMONS Governance Token");
        (, string memory domainName,,,,,) = token.eip712Domain();
        assertEq(domainName, "COMMONS Governance Token");
    }
}
