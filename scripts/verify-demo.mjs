import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  createPublicClient,
  createWalletClient,
  defineChain,
  formatEther,
  http,
  parseEther,
  parseEventLogs,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { ANVIL_ACCOUNTS } from "./lib/anvil-accounts.mjs";
import { CHAIN_ID, DEPLOYMENTS_DIR, RPC_URL, artifactPath, sleep } from "./lib/paths.mjs";

const chain = defineChain({
  id: CHAIN_ID,
  name: "Anvil Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  testnet: true,
});

const publicClient = createPublicClient({ chain, transport: http(RPC_URL) });

function artifact(fileName, contractName) {
  return JSON.parse(readFileSync(artifactPath(fileName, contractName), "utf8"));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function enumState(value) {
  return ["Active", "Defeated", "Succeeded", "Queued", "Executed"][Number(value)];
}

async function waitRpc() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const id = await publicClient.getChainId();
      assert(id === CHAIN_ID, `Expected chain ${CHAIN_ID}, got ${id}`);
      return;
    } catch (error) {
      if (i === 39) throw error;
      await sleep(500);
    }
  }
}

async function tx(label, wallet, request) {
  const hash = await wallet.writeContract(request);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  assert(receipt.status === "success", `${label} reverted`);
  console.log(`  ✓ ${label}`);
  console.log(`    tx ${hash}`);
  return receipt;
}

async function expectRevert(label, action) {
  try {
    await action();
  } catch (error) {
    console.log(`  ✓ ${label} (rejected as expected)`);
    return;
  }
  throw new Error(`${label} was NOT rejected`);
}

async function main() {
  console.log("COMMONS on-chain demo verification\n");
  await waitRpc();

  const deploymentPath = join(DEPLOYMENTS_DIR, "31337.json");
  let deployment;
  try {
    deployment = JSON.parse(readFileSync(deploymentPath, "utf8"));
  } catch {
    throw new Error("No deployment found. Run npm run deploy:local first.");
  }

  const governorAbi = artifact("CommonsGovernor", "CommonsGovernor").abi;
  const tokenAbi = artifact("CommonsToken", "CommonsToken").abi;
  const treasuryAbi = artifact("MockTreasury", "MockTreasury").abi;

  const alice = privateKeyToAccount(ANVIL_ACCOUNTS.alice.privateKey);
  const bob = privateKeyToAccount(ANVIL_ACCOUNTS.bob.privateKey);
  const charlie = privateKeyToAccount(ANVIL_ACCOUNTS.charlie.privateKey);
  const dave = privateKeyToAccount(ANVIL_ACCOUNTS.dave.privateKey);

  const wallets = Object.fromEntries(
    [alice, bob, charlie, dave].map((account) => [
      account.address,
      createWalletClient({ account, chain, transport: http(RPC_URL) }),
    ]),
  );

  const governor = deployment.contracts.governor;
  const token = deployment.contracts.token;
  const treasury = deployment.contracts.treasury;

  const beforeCount = await publicClient.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "proposalCount",
  });
  console.log(`Deployment: ${governor}`);
  console.log(`Existing proposals: ${beforeCount}\n`);

  const title = `Verification proposal ${new Date().toISOString().slice(11, 19)}`;
  const createReceipt = await tx("Create treasury-grant proposal (Alice)", wallets[alice.address], {
    address: governor,
    abi: governorAbi,
    functionName: "createProposal",
    args: [
      title,
      "Automated on-chain verification of snapshot voting, quorum, approval, timelock, and treasury execution.",
      120,
      1, // ActionType.TreasuryGrant
      bob.address,
      parseEther("0.25"),
      "Automated demo verification grant",
    ],
  });

  const createdEvents = parseEventLogs({
    abi: governorAbi,
    logs: createReceipt.logs,
    eventName: "ProposalCreated",
  });
  assert(createdEvents.length === 1, "ProposalCreated event missing");
  const proposalId = createdEvents[0].args.proposalId;
  console.log(`\nProposal #${proposalId}: ${title}`);

  const proposal = await publicClient.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "getProposal",
    args: [proposalId],
  });

  console.log("\nSnapshot checks");
  console.log(`  snapshot block: ${proposal.snapshotBlock}`);
  console.log(`  quorum required: ${formatEther(proposal.quorumRequired)} CMNS`);
  const snapshotPower = await publicClient.readContract({
    address: token,
    abi: tokenAbi,
    functionName: "getPastVotes",
    args: [alice.address, proposal.snapshotBlock],
  });
  assert(snapshotPower === parseEther("100"), "Alice snapshot power should be 100 CMNS");
  console.log(`  Alice snapshot power: ${formatEther(snapshotPower)} CMNS`);

  // Transfer after snapshot. This must not affect Alice's proposal voting power.
  await tx("Transfer 1 CMNS Alice -> Dave after snapshot", wallets[alice.address], {
    address: token,
    abi: tokenAbi,
    functionName: "transfer",
    args: [dave.address, parseEther("1")],
  });
  const afterTransferPower = await publicClient.readContract({
    address: token,
    abi: tokenAbi,
    functionName: "getPastVotes",
    args: [alice.address, proposal.snapshotBlock],
  });
  assert(afterTransferPower === parseEther("100"), "Snapshot power changed after transfer");
  console.log("  ✓ Snapshot power remains 100 CMNS after post-snapshot transfer");

  console.log("\nCasting votes");
  await tx("Alice votes For", wallets[alice.address], {
    address: governor,
    abi: governorAbi,
    functionName: "castVote",
    args: [proposalId, 1],
  });
  await tx("Bob votes Against", wallets[bob.address], {
    address: governor,
    abi: governorAbi,
    functionName: "castVote",
    args: [proposalId, 0],
  });
  await tx("Charlie votes Abstain", wallets[charlie.address], {
    address: governor,
    abi: governorAbi,
    functionName: "castVote",
    args: [proposalId, 2],
  });

  await expectRevert("Alice duplicate vote", () =>
    publicClient.simulateContract({
      account: alice,
      address: governor,
      abi: governorAbi,
      functionName: "castVote",
      args: [proposalId, 1],
    }),
  );

  await expectRevert("Dave vote with zero snapshot power", () =>
    publicClient.simulateContract({
      account: dave,
      address: governor,
      abi: governorAbi,
      functionName: "castVote",
      args: [proposalId, 1],
    }),
  );

  const afterVotes = await publicClient.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "getProposal",
    args: [proposalId],
  });
  console.log(
    `\nTally: For ${formatEther(afterVotes.forVotes)} · Against ${formatEther(afterVotes.againstVotes)} · Abstain ${formatEther(afterVotes.abstainVotes)}`,
  );

  console.log("\nAdvancing local chain past the voting deadline...");
  await publicClient.request({ method: "evm_increaseTime", params: [130] });
  await publicClient.request({ method: "evm_mine", params: [] });

  const outcome = await publicClient.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "proposalOutcome",
    args: [proposalId],
  });
  assert(outcome[0] === true, "Quorum not reached");
  assert(outcome[1] === true, "Approval threshold not reached");
  assert(Number(outcome[5]) === 2, `Expected Succeeded, got ${enumState(outcome[5])}`);
  console.log(
    `  ✓ Outcome: quorum ${outcome[0]}, approval ${Number(outcome[3]) / 100}%, state ${enumState(outcome[5])}`,
  );

  await tx("Queue proposal (Dave, permissionless)", wallets[dave.address], {
    address: governor,
    abi: governorAbi,
    functionName: "queue",
    args: [proposalId],
  });

  const queued = await publicClient.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "getProposal",
    args: [proposalId],
  });
  console.log(`  execution eligible at timestamp ${queued.executeAfter}`);

  console.log("\nAdvancing local chain past the execution delay...");
  await publicClient.request({ method: "evm_increaseTime", params: [70] });
  await publicClient.request({ method: "evm_mine", params: [] });

  const treasuryBefore = await publicClient.getBalance({ address: treasury });
  const bobBefore = await publicClient.getBalance({ address: bob.address });

  await tx("Execute proposal (Dave, permissionless)", wallets[dave.address], {
    address: governor,
    abi: governorAbi,
    functionName: "execute",
    args: [proposalId],
  });

  const executedState = await publicClient.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "state",
    args: [proposalId],
  });
  assert(Number(executedState) === 4, "Proposal not executed");

  const treasuryAfter = await publicClient.getBalance({ address: treasury });
  const bobAfter = await publicClient.getBalance({ address: bob.address });
  const grantCount = await publicClient.readContract({
    address: treasury,
    abi: treasuryAbi,
    functionName: "grantCount",
  });
  assert(bobAfter - bobBefore === parseEther("0.25"), "Bob did not receive the grant");
  assert(
    treasuryBefore - treasuryAfter === parseEther("0.25"),
    "Treasury balance did not decrease",
  );

  console.log(`  ✓ Treasury grant executed; Bob +0.25 ETH, grant count ${grantCount}`);
  console.log(`  ✓ State: ${enumState(executedState)}`);

  await expectRevert("Second execution", () =>
    publicClient.simulateContract({
      account: dave,
      address: governor,
      abi: governorAbi,
      functionName: "execute",
      args: [proposalId],
    }),
  );

  console.log("\nAll on-chain checks passed.");
  console.log(
    "Note: this script created a real proposal and moved 0.25 test ETH on your local Anvil chain.",
  );
}

main().catch((error) => {
  console.error("\nVerification failed:");
  console.error(error.shortMessage || error.message || error);
  process.exitCode = 1;
});
