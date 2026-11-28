import { createPublicClient, createWalletClient, http, parseEther, formatEther } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { defineChain } from "viem";
import { ANVIL_ACCOUNTS } from "./lib/anvil-accounts.mjs";
import { CHAIN_ID, RPC_URL } from "./lib/paths.mjs";
import { readFileSync } from "node:fs";
import { artifactPath } from "./lib/paths.mjs";

const chain = defineChain({
  id: CHAIN_ID,
  name: "Anvil Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  testnet: true,
});

const publicClient = createPublicClient({ chain, transport: http(RPC_URL) });
const electionAbi = JSON.parse(
  readFileSync(artifactPath("CommonsElection", "CommonsElection"), "utf8"),
).abi;

const deployment = JSON.parse(readFileSync("apps/web/src/generated/deployment.json", "utf8"));
const electionAddress = deployment.contracts.election;

const walletFor = (member) =>
  createWalletClient({
    account: privateKeyToAccount(member.privateKey),
    chain,
    transport: http(RPC_URL),
  });

let failures = 0;
function check(label, ok, detail = "") {
  console.log(`  ${ok ? "✓" : "✗"} ${label}${detail ? `  ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function advance(seconds) {
  await publicClient.request({ method: "evm_increaseTime", params: [seconds] });
  await publicClient.request({ method: "evm_mine", params: [] });
}

console.log("COMMONS election verification\n");
console.log(`Election: ${electionAddress}`);

const title = await publicClient.readContract({
  address: electionAddress,
  abi: electionAbi,
  functionName: "title",
});
const candidateCount = await publicClient.readContract({
  address: electionAddress,
  abi: electionAddress && electionAbi,
  functionName: "candidateCount",
});
console.log(`Title: ${title}`);
console.log(`Candidates: ${candidateCount}\n`);

// Results must be sealed while voting is open.
let sealed = false;
try {
  await publicClient.readContract({
    address: electionAddress,
    abi: electionAbi,
    functionName: "tally",
  });
} catch {
  sealed = true;
}
check("Tally is sealed before the deadline", sealed);

// Alice -> candidate 0, Bob -> candidate 1, Charlie abstains.
async function cast(member, index, abstain) {
  const wallet = walletFor(member);
  const hash = await wallet.writeContract({
    address: electionAddress,
    abi: electionAbi,
    functionName: "castBallot",
    args: [index, abstain],
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  return receipt;
}

const aliceReceipt = await cast(ANVIL_ACCOUNTS.alice, 0, false);
check("Alice casts a ballot for candidate 0", aliceReceipt.status === "success");

// Duplicate ballot must revert.
let duplicateRejected = false;
try {
  await publicClient.simulateContract({
    address: electionAddress,
    abi: electionAbi,
    functionName: "castBallot",
    args: [1, false],
    account: ANVIL_ACCOUNTS.alice.address,
  });
} catch {
  duplicateRejected = true;
}
check("Alice duplicate ballot rejected", duplicateRejected);

const bobReceipt = await cast(ANVIL_ACCOUNTS.bob, 1, false);
check("Bob casts a ballot for candidate 1", bobReceipt.status === "success");

const charlieReceipt = await cast(ANVIL_ACCOUNTS.charlie, 0, true);
check("Charlie abstains", charlieReceipt.status === "success");

// Dave has no snapshot power.
let zeroWeightRejected = false;
try {
  await publicClient.simulateContract({
    address: electionAddress,
    abi: electionAbi,
    functionName: "castBallot",
    args: [0, false],
    account: ANVIL_ACCOUNTS.dave.address,
  });
} catch {
  zeroWeightRejected = true;
}
check("Zero-weight ballot rejected (Dave)", zeroWeightRejected);

const aliceBallot = await publicClient.readContract({
  address: electionAddress,
  abi: electionAbi,
  functionName: "getBallot",
  args: [ANVIL_ACCOUNTS.alice.address],
});
check(
  "Ballot weight uses snapshot power",
  aliceBallot.weight === parseEther("100"),
  `${formatEther(aliceBallot.weight)} CMNS`,
);

// Finalize before the deadline must fail.
let earlyFinalizeRejected = false;
try {
  await publicClient.simulateContract({
    address: electionAddress,
    abi: electionAbi,
    functionName: "finalize",
    account: ANVIL_ACCOUNTS.dave.address,
  });
} catch {
  earlyFinalizeRejected = true;
}
check("Finalize before deadline rejected", earlyFinalizeRejected);

console.log("\nAdvancing past the voting deadline...");
await advance(700);

// Permissionless finalize from Dave (no voting power).
const daveWallet = walletFor(ANVIL_ACCOUNTS.dave);
const finalizeHash = await daveWallet.writeContract({
  address: electionAddress,
  abi: electionAbi,
  functionName: "finalize",
  args: [],
});
const finalizeReceipt = await publicClient.waitForTransactionReceipt({ hash: finalizeHash });
check("Finalize is permissionless", finalizeReceipt.status === "success");

const tally = await publicClient.readContract({
  address: electionAddress,
  abi: electionAbi,
  functionName: "tally",
});
check("Quorum reached", tally.quorumReached === true);
check(
  "Valid votes = 160 CMNS",
  tally.validVotes === parseEther("160"),
  formatEther(tally.validVotes),
);
check(
  "Abstain = 40 CMNS",
  tally.abstainVotes === parseEther("40"),
  formatEther(tally.abstainVotes),
);
check("Winner is candidate 0", Number(tally.winnerIndex) === 0);
check(
  "Winning votes = 100 CMNS",
  tally.winningVotes === parseEther("100"),
  formatEther(tally.winningVotes),
);

const [winnerIndex, certified] = await publicClient.readContract({
  address: electionAddress,
  abi: electionAbi,
  functionName: "winner",
});
check("Winner certified", certified === true, `index ${winnerIndex}`);

let secondFinalizeRejected = false;
try {
  await publicClient.simulateContract({
    address: electionAddress,
    abi: electionAbi,
    functionName: "finalize",
    account: ANVIL_ACCOUNTS.dave.address,
  });
} catch {
  secondFinalizeRejected = true;
}
check("Second finalize rejected", secondFinalizeRejected);

const results = await publicClient.readContract({
  address: electionAddress,
  abi: electionAbi,
  functionName: "getResults",
});
console.log("\nResults:");
results.forEach((candidate, index) => {
  console.log(`  ${index}. ${candidate.name.padEnd(16)} ${formatEther(candidate.votes)} CMNS`);
});

console.log(
  failures === 0 ? "\nAll election checks passed." : `\n${failures} election check(s) FAILED.`,
);
process.exitCode = failures === 0 ? 0 : 1;
