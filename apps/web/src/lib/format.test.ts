import { describe, expect, it } from "vitest";
import { parseEther } from "viem";
import {
  clampPercent,
  formatBps,
  formatCountdown,
  formatDuration,
  formatEth,
  formatToken,
  percentOf,
  pluralize,
  shortAddress,
  shortHash,
} from "@/lib/format";

describe("formatToken", () => {
  it("formats 18-decimal token amounts with grouping and trimmed fractions", () => {
    expect(formatToken(parseEther("100"))).toBe("100");
    expect(formatToken(parseEther("1234.5"))).toBe("1,234.5");
    expect(formatToken(parseEther("0.123456"))).toBe("0.12");
  });

  it("returns an em dash for undefined values", () => {
    expect(formatToken(undefined)).toBe("—");
  });

  it("supports non-18 decimal tokens", () => {
    expect(formatToken(1_500_000n, 6)).toBe("1.5");
  });
});

describe("formatEth", () => {
  it("trims trailing zeros and groups thousands", () => {
    expect(formatEth(parseEther("10"))).toBe("10");
    expect(formatEth(parseEther("0.25"))).toBe("0.25");
    expect(formatEth(parseEther("12345.6789"))).toBe("12,345.6789");
  });

  it("handles undefined", () => {
    expect(formatEth(undefined)).toBe("—");
  });
});

describe("formatBps", () => {
  it("converts basis points to percentages", () => {
    expect(formatBps(5_000)).toBe("50%");
    expect(formatBps(3333n)).toBe("33.33%");
    expect(formatBps(0)).toBe("0%");
  });
});

describe("formatDuration and formatCountdown", () => {
  it("formats durations from seconds to days", () => {
    expect(formatDuration(45)).toBe("45 seconds");
    expect(formatDuration(60)).toBe("1m");
    expect(formatDuration(3_600)).toBe("1h");
    expect(formatDuration(90_061)).toBe("1d 1h 1m");
    expect(formatDuration(undefined)).toBe("—");
  });

  it("formats countdowns and clamps negatives to zero", () => {
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(-10)).toBe("00:00");
    expect(formatCountdown(61)).toBe("00:01:01");
    expect(formatCountdown(90_061)).toBe("1d 01:01:01");
  });
});

describe("address and hash helpers", () => {
  it("shortens addresses and hashes", () => {
    expect(shortAddress("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", 4)).toBe("0xf39F…2266");
    expect(shortAddress(undefined)).toBe("—");
    expect(shortHash("0xabcdef123456", 3)).toBe("0xabc…456");
    expect(shortHash(undefined)).toBe("—");
  });
});

describe("percent helpers", () => {
  it("computes basis-point percentages with bigint math", () => {
    expect(percentOf(50n, 200n)).toBe(25);
    expect(percentOf(1n, 3n)).toBeCloseTo(33.33, 2);
    expect(percentOf(1n, 0n)).toBe(0);
  });

  it("clamps percentages into 0..100", () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(42.5)).toBe(42.5);
  });
});

describe("pluralize", () => {
  it("pluralizes counts", () => {
    expect(pluralize(1, "vote")).toBe("1 vote");
    expect(pluralize(2, "vote")).toBe("2 votes");
    expect(pluralize(2, "entry", "entries")).toBe("2 entries");
  });
});
