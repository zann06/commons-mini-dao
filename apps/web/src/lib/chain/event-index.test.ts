import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicClient } from "viem";
import { EventIndex, resetEventIndexes } from "./event-index";

const ADDRESS = "0x00000000000000000000000000000000000000aa" as const;

type FakeLog = {
  transactionHash: `0x${string}`;
  logIndex: number;
  blockNumber: bigint;
  removed: boolean;
};

function fakeLog(blockNumber: bigint, logIndex = 0): FakeLog {
  const hash = blockNumber.toString(16).padStart(64, "0");
  return {
    transactionHash: `0x${hash}`,
    logIndex,
    blockNumber,
    removed: false,
  };
}

function makeClient(initialLatest: bigint, initialLogs: FakeLog[] = []) {
  let latest = initialLatest;
  const logs = [...initialLogs];

  const getLogs = vi.fn(async ({ fromBlock, toBlock }: { fromBlock: bigint; toBlock: bigint }) =>
    logs.filter((log) => log.blockNumber >= fromBlock && log.blockNumber <= toBlock),
  );
  const getBlockNumber = vi.fn(async () => latest);

  const client = {
    chain: { id: 31337 },
    getBlockNumber,
    getLogs,
  } as unknown as PublicClient;

  return {
    client,
    getLogs,
    getBlockNumber,
    setLatest(value: bigint) {
      latest = value;
    },
    addLog(log: FakeLog) {
      logs.push(log);
    },
    replaceLogs(next: FakeLog[]) {
      logs.splice(0, logs.length, ...next);
    },
  };
}

describe("EventIndex", () => {
  beforeEach(() => {
    resetEventIndexes();
  });

  it("scans once, then only fetches the delta", async () => {
    const chain = makeClient(10n, [fakeLog(6n), fakeLog(10n)]);
    const index = new EventIndex(chain.client, ADDRESS, 5n);

    const first = await index.sync();
    expect(first.logs).toHaveLength(2);
    expect(first.scannedTo).toBe(10n);
    expect(first.version).toBe(1);
    expect(chain.getLogs).toHaveBeenCalledTimes(1);
    expect(chain.getLogs).toHaveBeenLastCalledWith({
      address: ADDRESS,
      fromBlock: 5n,
      toBlock: 10n,
    });

    // Nothing new: no getLogs at all, only the height probe.
    await index.sync();
    expect(chain.getLogs).toHaveBeenCalledTimes(1);
    expect(chain.getBlockNumber).toHaveBeenCalledTimes(2);

    chain.setLatest(13n);
    chain.addLog(fakeLog(12n));
    const third = await index.sync();
    expect(chain.getLogs).toHaveBeenCalledTimes(2);
    expect(chain.getLogs).toHaveBeenLastCalledWith({
      address: ADDRESS,
      fromBlock: 11n,
      toBlock: 13n,
    });
    expect(third.logs).toHaveLength(3);
    expect(third.version).toBe(2);
  });

  it("drops the cache when the chain height moves backwards", async () => {
    const chain = makeClient(10n, [fakeLog(6n), fakeLog(10n)]);
    const index = new EventIndex(chain.client, ADDRESS, 5n);
    await index.sync();

    chain.setLatest(4n);
    const reset = await index.sync();
    expect(reset.logs).toHaveLength(0);
    expect(reset.resets).toBe(1);
    expect(reset.version).toBe(2);

    // A real reset re-mines the chain; block 6 no longer carries the old log.
    chain.setLatest(7n);
    chain.replaceLogs([fakeLog(7n)]);
    const rescanned = await index.sync();
    expect(chain.getLogs).toHaveBeenLastCalledWith({
      address: ADDRESS,
      fromBlock: 5n,
      toBlock: 7n,
    });
    expect(rescanned.logs).toHaveLength(1);
  });

  it("shares one in-flight scan between concurrent callers", async () => {
    let resolveHeight: (value: bigint) => void = () => undefined;
    const height = new Promise<bigint>((resolve) => {
      resolveHeight = resolve;
    });
    const getBlockNumber = vi.fn(() => height);
    const getLogs = vi.fn(async () => [fakeLog(9n)]);
    const client = { chain: { id: 31337 }, getBlockNumber, getLogs } as unknown as PublicClient;

    const index = new EventIndex(client, ADDRESS, 5n);
    const first = index.sync();
    const second = index.sync();
    resolveHeight(9n);

    const [left, right] = await Promise.all([first, second]);
    expect(left).toBe(right);
    expect(getBlockNumber).toHaveBeenCalledTimes(1);
    expect(getLogs).toHaveBeenCalledTimes(1);
  });

  it("chunks ranges above the per-request limit", async () => {
    const chain = makeClient(12_000n, [fakeLog(1n), fakeLog(12_000n)]);
    const index = new EventIndex(chain.client, ADDRESS, 1n);

    const snapshot = await index.sync();
    expect(snapshot.logs).toHaveLength(2);
    expect(chain.getLogs).toHaveBeenCalledTimes(3);
    expect(chain.getLogs.mock.calls.map(([range]) => [range.fromBlock, range.toBlock])).toEqual([
      [1n, 5_000n],
      [5_001n, 10_000n],
      [10_001n, 12_000n],
    ]);
  });

  it("ignores duplicate logs inside a chunk", async () => {
    const duplicate = fakeLog(6n, 3);
    const chain = makeClient(8n, [duplicate, duplicate]);
    const index = new EventIndex(chain.client, ADDRESS, 5n);

    const snapshot = await index.sync();
    expect(snapshot.logs).toHaveLength(1);
  });
});
