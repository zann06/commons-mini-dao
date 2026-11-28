import { expect, test, type Page } from "@playwright/test";
import { connectDemoAccount, useEnglish } from "./helpers";

const BOB_ADDRESS = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";

const TITLE = `E2E treasury grant ${Date.now()}`;
const DESCRIPTION =
  "End-to-end Playwright run: create a grant proposal, vote from three seeded accounts, wait out the voting deadline, queue, wait out the execution delay, and execute the treasury transfer.";

async function advanceTime(page: Page) {
  await page.locator("header").getByTestId("advance-time").click();
  await expect(page.getByTestId("toast-region")).toContainText(/Chain advanced 120s/i);
}

test.describe("COMMONS governance lifecycle", () => {
  test.beforeEach(async ({ page }) => {
    // The interface defaults to Indonesian; these assertions are the English copy.
    await useEnglish(page);
  });

  test("create, snapshot vote, pass, queue, and execute a treasury grant", async ({ page }) => {
    test.setTimeout(240_000);

    await page.goto("/dao/demo/proposals/create");
    await expect(page.getByRole("heading", { name: "Create proposal" })).toBeVisible();

    await connectDemoAccount(page, "alice");

    // Alice holds 100 CMNS at the proposal snapshot.
    await expect(page.getByText("100 CMNS").first()).toBeVisible();

    await page.getByTestId("proposal-title").fill(TITLE);
    await page.getByTestId("proposal-description").fill(DESCRIPTION);
    await page.getByTestId("action-grant").click();
    await page.getByTestId("grant-recipient").fill(BOB_ADDRESS);
    await page.getByTestId("grant-amount").fill("0.25");
    await page.getByTestId("grant-memo").fill("E2E design sprint grant");

    const submit = page.getByTestId("submit-proposal");
    await expect(submit).toBeEnabled();
    await submit.click();

    await page.waitForURL(/\/proposal\/\d+$/, { timeout: 60_000 });
    const proposalUrl = page.url();
    const proposalId = proposalUrl.split("/").pop();
    expect(proposalId).toMatch(/^\d+$/);

    // Proposal is live on the governor, not a mock.
    await expect(page.getByRole("heading", { name: TITLE })).toBeVisible();
    await expect(page.getByTestId("proposal-state")).toHaveText("Active");
    await expect(page.getByText("Treasury grant · 0.25 ETH")).toBeVisible();

    // Snapshot voting power comes from the token's historical checkpoint.
    await expect(page.getByTestId("snapshot-power")).toHaveText("100 CMNS");

    // Alice votes For.
    await page.getByTestId("vote-for").click();
    await expect(page.getByTestId("vote-receipt")).toContainText("For");
    await expect(page.getByTestId("vote-receipt")).toContainText("100 CMNS");

    // Bob votes Against with his own snapshot weight.
    await connectDemoAccount(page, "bob");
    await expect(page.getByTestId("snapshot-power")).toHaveText("60 CMNS");
    await page.getByTestId("vote-against").click();
    await expect(page.getByTestId("vote-receipt")).toContainText("Against");
    await expect(page.getByTestId("vote-receipt")).toContainText("60 CMNS");

    // Charlie abstains: counts toward quorum, not approval.
    await connectDemoAccount(page, "charlie");
    await expect(page.getByTestId("snapshot-power")).toHaveText("40 CMNS");
    await page.getByTestId("vote-abstain").click();
    await expect(page.getByTestId("vote-receipt")).toContainText("Abstain");
    await expect(page.getByTestId("vote-receipt")).toContainText("40 CMNS");

    // Alice cannot vote twice; the contract would revert with AlreadyVoted.
    await connectDemoAccount(page, "alice");
    await expect(page.getByTestId("vote-receipt")).toContainText("For");
    await expect(page.getByTestId("vote-for")).toBeDisabled();
    await expect(page.getByTestId("vote-against")).toBeDisabled();
    await expect(page.getByTestId("vote-abstain")).toBeDisabled();

    // Tally is read from chain state.
    const tally = page.getByTestId("tally");
    await expect(tally).toContainText("100");
    await expect(tally).toContainText("60");
    await expect(tally).toContainText("40");

    // Advance past the 120s voting deadline.
    await advanceTime(page);
    await expect(page.getByTestId("proposal-state")).toHaveText("Passed", { timeout: 30_000 });

    // Queue starts the 60s execution delay. Any account may queue.
    await page.getByTestId("queue-button").click();
    await expect(page.getByTestId("proposal-state")).toHaveText("Queued", { timeout: 30_000 });

    // Advance past the execution delay, then execute permissionlessly.
    await advanceTime(page);
    const execute = page.getByTestId("execute-button");
    await expect(execute).toBeEnabled({ timeout: 30_000 });
    await execute.click();

    await expect(page.getByTestId("proposal-state")).toHaveText("Executed", { timeout: 30_000 });
    await expect(page.getByText("Executed on-chain").first()).toBeVisible();
    await expect(page.getByTestId("execute-button")).toHaveCount(0);
    await expect(page.getByTestId("queue-button")).toHaveCount(0);

    // The treasury recorded the grant from the executed proposal.
    await page.goto("/treasury");
    const grantRow = page.getByTestId("grant-row").filter({ hasText: `#${proposalId}` });
    await expect(grantRow).toBeVisible({ timeout: 30_000 });
    await expect(grantRow).toContainText("0.25 ETH");
    await expect(grantRow).toContainText("E2E design sprint grant");
    await expect(page.getByTestId("grant-list")).toContainText("0.25");
  });
});
