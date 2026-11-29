"use client";

import type { PublicClient } from "viem";

const timestamps = new Map<string, bigint>();

function keyFor(client: PublicClient, blockNumber: bigint): string {
  return `${client.chain?.id ?? "unknown"}:${blockNumber.toString()}`;
}

/**
 * Resolves block timestamps without re-reading blocks the page has already seen.
 *
 * `useActivity` needs a timestamp per event block. Refetching those blocks on every poll
 * was a second, quieter source of RPC traffic; this cache turns it into one read per block
 * for the lifetime of the page. A chain reset clears it (see `EventIndex`).
 */
export async function resolveBlockTimestamps(
  client: PublicClient,
  blockNumbers: readonly bigint[],
): Promise<Map<bigint, bigint>> {
  const unique = [...new Set(blockNumbers)];
  const missing = unique.filter((blockNumber) => !timestamps.has(keyFor(client, blockNumber)));

  if (missing.length > 0) {
    const fetched = await Promise.all(
      missing.map((blockNumber) => client.getBlock({ blockNumber }).catch(() => undefined)),
    );
    fetched.forEach((block, index) => {
      if (!block) return;
      timestamps.set(keyFor(client, missing[index]!), block.timestamp);
    });
  }

  const result = new Map<bigint, bigint>();
  for (const blockNumber of unique) {
    const timestamp = timestamps.get(keyFor(client, blockNumber));
    if (timestamp !== undefined) result.set(blockNumber, timestamp);
  }
  return result;
}

export function clearBlockTimestampCache(): void {
  timestamps.clear();
}
