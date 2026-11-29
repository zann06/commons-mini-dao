"use client";

import type { Address, PublicClient } from "viem";
import { clearBlockTimestampCache } from "@/lib/chain/block-times";

type IndexedLog = Awaited<ReturnType<PublicClient["getLogs"]>>[number];

export type EventIndexSnapshot = {
  /** Every log seen for the contract, oldest first. Stable reference until new logs arrive. */
  readonly logs: readonly IndexedLog[];
  /** Highest block that has been scanned, inclusive. */
  readonly scannedTo: bigint;
  /** Latest block the node reported during the last sync. */
  readonly latestBlock: bigint;
  /** Increments only when new logs are appended, so consumers can memoise parsing. */
  readonly version: number;
  /** How many times a chain reset (block height moving backwards) was detected. */
  readonly resets: number;
};

/**
 * Upper bound on a single `eth_getLogs` call.
 *
 * Anvil has no range limit, but a real RPC usually does. Chunking keeps this indexer
 * usable beyond the demo without changing its API, and the cursor only advances after
 * every chunk in a sync has succeeded.
 */
const MAX_BLOCK_RANGE = 5_000n;

function logKey(log: IndexedLog): string {
  return `${log.transactionHash ?? "pending"}:${log.logIndex ?? 0}`;
}

/**
 * Incremental event index for one contract.
 *
 * The dashboard used to re-read every log from the deployment block on each poll:
 * `useElectionParticipation` every 4s and `useActivity` every 5s. On a local chain that
 * is wasteful; on a remote one it is the first thing an RPC provider rate-limits. This
 * class keeps a cursor and appends only the blocks it has not seen.
 *
 * The cache lives for the lifetime of the page. A chain reset is detected when the node
 * reports a height below the cursor (Anvil's `evm_revert`/reset path); the index then
 * drops its logs and rescans from the deployment block. A same-height reorg is not
 * detected — the local demo never produces one, and a production indexer would need
 * block-hash ancestry checks instead of this in-memory cursor.
 */
export class EventIndex {
  private logs: IndexedLog[] = [];
  private cursor: bigint;
  private latestBlock = 0n;
  private version = 0;
  private resets = 0;
  private inFlight: Promise<EventIndexSnapshot> | null = null;
  private snapshotCache: EventIndexSnapshot | null = null;

  constructor(
    private readonly client: PublicClient,
    readonly address: Address,
    readonly fromBlock: bigint,
  ) {
    this.cursor = fromBlock > 0n ? fromBlock - 1n : 0n;
  }

  snapshot(): EventIndexSnapshot {
    if (
      !this.snapshotCache ||
      this.snapshotCache.version !== this.version ||
      this.snapshotCache.latestBlock !== this.latestBlock
    ) {
      this.snapshotCache = {
        logs: this.logs,
        scannedTo: this.cursor,
        latestBlock: this.latestBlock,
        version: this.version,
        resets: this.resets,
      };
    }
    return this.snapshotCache;
  }

  /**
   * Pulls the delta since the last sync.
   *
   * Concurrent callers share one request: React Query may refetch while a previous poll
   * is still in flight, and two overlapping scans would fetch the same range twice.
   */
  async sync(): Promise<EventIndexSnapshot> {
    if (this.inFlight) return this.inFlight;
    this.inFlight = this.syncOnce().finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }

  private async syncOnce(): Promise<EventIndexSnapshot> {
    const latest = await this.client.getBlockNumber();

    if (latest < this.cursor) {
      // The chain went backwards: a reset/revert. Cached timestamps are stale too.
      // Bump the version even if the rescan finds no logs, otherwise a consumer that
      // keys off `version` would keep rendering the pre-reset activity feed.
      this.logs = [];
      this.cursor = this.fromBlock > 0n ? this.fromBlock - 1n : 0n;
      this.resets += 1;
      this.version += 1;
      clearBlockTimestampCache();
    }

    this.latestBlock = latest;
    if (latest <= this.cursor) return this.snapshot();

    const seen = new Set(this.logs.map(logKey));
    const next: IndexedLog[] = [];

    let start = this.cursor + 1n;
    while (start <= latest) {
      const end = start + MAX_BLOCK_RANGE - 1n > latest ? latest : start + MAX_BLOCK_RANGE - 1n;
      const chunk = await this.client.getLogs({
        address: this.address,
        fromBlock: start,
        toBlock: end,
      });

      for (const log of chunk) {
        if (log.removed) continue;
        const key = logKey(log);
        // A range can overlap after a race or a reset; the contract guarantees one
        // ballot per address, but duplicate rows would still inflate activity counts.
        if (seen.has(key)) continue;
        seen.add(key);
        next.push(log);
      }

      start = end + 1n;
    }

    this.logs = [...this.logs, ...next];
    this.cursor = latest;
    if (next.length > 0) this.version += 1;

    return this.snapshot();
  }
}

const indexes = new Map<string, EventIndex>();

/**
 * One index per chain + contract + start block, shared by every hook on the page.
 * Without this registry, `useActivity` and the election page would each keep their own
 * cursor and double the `eth_getLogs` traffic.
 */
export function getEventIndex(
  client: PublicClient,
  address: Address,
  fromBlock: bigint,
): EventIndex {
  const key = `${client.chain?.id ?? "unknown"}:${address.toLowerCase()}:${fromBlock.toString()}`;
  let index = indexes.get(key);
  if (!index) {
    index = new EventIndex(client, address, fromBlock);
    indexes.set(key, index);
  }
  return index;
}

/** Test/HMR helper: forget every cursor. */
export function resetEventIndexes(): void {
  indexes.clear();
}
