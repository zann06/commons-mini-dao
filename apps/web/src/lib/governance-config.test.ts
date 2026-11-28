import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS, DEMO_ACCOUNT_STORAGE_KEY, findDemoAccount } from "@/lib/demo-accounts";
import {
  ACTION_LABEL,
  ACTION_TYPE,
  PROPOSAL_STATE,
  PROPOSAL_STATE_LABEL,
  VOTE_LABEL,
  VOTE_TYPE,
} from "@/lib/constants";
import deployment from "@/generated/deployment.json";

describe("demo accounts", () => {
  it("exposes the seeded local signers with deterministic addresses", () => {
    expect(DEMO_ACCOUNTS.map((account) => account.label)).toEqual([
      "Alice",
      "Bob",
      "Charlie",
      "Dave",
    ]);
    expect(findDemoAccount("alice")?.address).toBe("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266");
    expect(findDemoAccount("bob")?.seededTokens).toBe("60");
    expect(findDemoAccount("charlie")?.seededTokens).toBe("40");
  });

  it("returns undefined for unknown or empty keys", () => {
    expect(findDemoAccount("mallory")).toBeUndefined();
    expect(findDemoAccount(null)).toBeUndefined();
    expect(findDemoAccount(undefined)).toBeUndefined();
  });

  it("uses a stable local storage key", () => {
    expect(DEMO_ACCOUNT_STORAGE_KEY).toBe("commons.demoAccount");
  });

  it("matches the deployment fixture written by the deploy script", () => {
    for (const account of deployment.demoAccounts) {
      expect(findDemoAccount(account.key)?.address).toBe(account.address);
    }
  });
});

describe("governance constants", () => {
  it("keeps vote enum values aligned with the Solidity contract", () => {
    expect(VOTE_TYPE.Against).toBe(0);
    expect(VOTE_TYPE.For).toBe(1);
    expect(VOTE_TYPE.Abstain).toBe(2);
    expect(VOTE_LABEL[VOTE_TYPE.For]).toBe("For");
  });

  it("keeps action enum values aligned with the Solidity contract", () => {
    expect(ACTION_TYPE.Signal).toBe(0);
    expect(ACTION_TYPE.TreasuryGrant).toBe(1);
    expect(ACTION_LABEL[ACTION_TYPE.TreasuryGrant]).toBe("Treasury grant");
  });

  it("labels all five proposal states", () => {
    expect(PROPOSAL_STATE.Active).toBe(0);
    expect(PROPOSAL_STATE.Executed).toBe(4);
    for (const value of Object.values(PROPOSAL_STATE)) {
      expect(PROPOSAL_STATE_LABEL[value]).toBeTruthy();
    }
  });
});
