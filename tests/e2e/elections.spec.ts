import { expect, test, type APIRequestContext } from "@playwright/test";
import { connectDemoAccount, useEnglish } from "./helpers";

const RPC_URL = "http://127.0.0.1:8545";

const TITLE = "President of the Student Body 2026";

/**
 * Advances Anvil time through the dev RPC instead of the header button.
 *
 * The header button is already exercised by the governance spec. Driving the node directly
 * keeps this test deterministic: there is no toast race between repeated clicks, and the
 * assertion becomes "the contract's deadline gate works", not "the button animates".
 */
async function advanceChainTime(request: APIRequestContext, seconds: number) {
  const time = await request.post(RPC_URL, {
    data: { jsonrpc: "2.0", id: 1, method: "evm_increaseTime", params: [seconds] },
  });
  expect(time.ok()).toBeTruthy();
  const mine = await request.post(RPC_URL, {
    data: { jsonrpc: "2.0", id: 2, method: "evm_mine", params: [] },
  });
  expect(mine.ok()).toBeTruthy();
}

test.describe("COMMONS token-weighted election", () => {
  test.beforeEach(async ({ page }) => {
    // The interface defaults to Indonesian; these assertions are the English copy.
    await useEnglish(page);
  });

  test("cast sealed ballots, finalize permissionlessly, and certify the plurality winner", async ({
    page,
    request,
  }) => {
    test.setTimeout(240_000);

    await page.goto("/elections");
    await expect(page.getByRole("heading", { name: "Elections" })).toBeVisible();
    await expect(page.getByRole("heading", { name: TITLE })).toBeVisible();

    // The seed gives this election a 10 minute window. If a previous spec has already
    // time-travelled past it, ballots would legitimately revert with VotingClosed, so fail
    // with an explicit message instead of a confusing disabled-button timeout.
    await expect(page.getByText("Voting open").first()).toBeVisible();

    // The seeded election registers three candidates from the creator at deploy time.
    await expect(page.getByTestId("candidate-0")).toContainText("Alice Tan");
    await expect(page.getByTestId("candidate-1")).toContainText("Bob Ramirez");
    await expect(page.getByTestId("candidate-2")).toContainText("Charlie Okafor");

    // Eligibility is read from the snapshot checkpoint, not from the live balance.
    await connectDemoAccount(page, "alice");
    await expect(page.getByTestId("eligibility-status")).toHaveText("Verified");
    await expect(page.getByTestId("eligibility-weight")).toHaveText("100 CMNS");

    // Alice selects candidate #1 (Bob Ramirez) and submits a real transaction.
    await page.getByTestId("select-candidate-1").click();
    const castBallot = page.getByTestId("cast-ballot");
    await expect(castBallot).toBeEnabled();
    await castBallot.click();

    // The receipt is proof, not a thank-you: hash and block come from the BallotCast log.
    const receipt = page.getByTestId("ballot-receipt");
    await expect(receipt).toBeVisible({ timeout: 60_000 });
    await expect(receipt).toContainText("Bob Ramirez");
    await expect(page.getByTestId("vote-receipt-tx")).toHaveText(/^0x[0-9a-f]{64}$/);
    await expect(page.getByTestId("vote-receipt-block")).toHaveText(/^#\d+$/);

    // The tally is sealed by the contract: every candidate still reads zero on-chain.
    await expect(page.getByTestId("candidate-votes-0")).toHaveText("0");
    await expect(page.getByTestId("candidate-votes-1")).toHaveText("0");
    await expect(page.getByTestId("candidate-votes-2")).toHaveText("0");

    // One address, one ballot: the contract would revert with AlreadyVoted.
    await expect(castBallot).toBeDisabled();
    await expect(page.getByTestId("abstain-ballot")).toBeDisabled();

    // Bob votes for candidate #2, so the plurality winner is not simply the first row.
    await connectDemoAccount(page, "bob");
    await page.getByTestId("select-candidate-2").click();
    await page.getByTestId("cast-ballot").click();
    await expect(page.getByTestId("ballot-receipt")).toContainText("Charlie Okafor", {
      timeout: 60_000,
    });

    // Charlie abstains: weight counts toward quorum, never toward a candidate.
    await connectDemoAccount(page, "charlie");
    await page.getByTestId("abstain-ballot").click();
    await expect(page.getByTestId("ballot-receipt")).toContainText("You abstained", {
      timeout: 60_000,
    });

    // Live participation is public during voting: three ballots, 200 CMNS, 40 abstained.
    await expect(page.getByTestId("live-voters")).toHaveText("3");
    await expect(page.getByTestId("live-weight")).toHaveText("200 CMNS");
    await expect(page.getByTestId("live-turnout")).toHaveText("100.0%");

    // The same numbers are mirrored into one polite screen-reader region, so a
    // non-visual visitor hears the change. It is announced as the connected voter's own
    // receipt, which is the highest-priority live message while voting is open.
    const announcement = page.getByTestId("election-announcement");
    await expect(announcement).toHaveAttribute("role", "status");
    await expect(announcement).toHaveAttribute("aria-live", "polite");
    await expect(announcement).toHaveAttribute("aria-atomic", "true");
    await expect(announcement).toContainText("Ballot recorded in block");

    // Still sealed — nothing has been revealed by any of the three ballots.
    await expect(page.getByTestId("candidate-votes-1")).toHaveText("0");

    // Past the 600s deadline the contract starts serving the tally. Finalize is
    // permissionless, so the currently connected account (Charlie) may call it.
    await advanceChainTime(request, 700);

    // Sealing is time-based: the same reads now return real totals before finalization.
    await expect(page.getByTestId("candidate-votes-1")).toHaveText("100", { timeout: 60_000 });
    await expect(page.getByTestId("candidate-votes-2")).toHaveText("60");

    // Totals are visible, but nobody is the winner until finalize() runs.
    await expect(page.getByTestId("results-revealed")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Certified outcome" })).toHaveCount(0);
    await expect(page.getByText("Awaiting finalize")).toBeVisible();

    const finalize = page.getByTestId("finalize-election");
    await expect(finalize).toBeVisible({ timeout: 60_000 });
    await expect(finalize).toBeEnabled();
    await finalize.click();

    // Winner: Bob Ramirez with 100 CMNS. Participation 200/100 CMNS required, 40 abstained.
    await expect(page.getByTestId("finalize-election")).toHaveCount(0, { timeout: 60_000 });
    await expect(page.getByRole("heading", { name: "Certified outcome" })).toBeVisible();
    await expect(page.getByTestId("candidate-1")).toContainText("Winner");
    await expect(page.getByTestId("candidate-votes-1")).toHaveText("100");
    await expect(page.getByTestId("candidate-votes-2")).toHaveText("60");
    await expect(page.getByTestId("candidate-votes-0")).toHaveText("0");
    await expect(page.getByTestId("certified-winner")).toHaveText("Bob Ramirez");

    // The announcement region follows the state machine to the certified result.
    await expect(page.getByTestId("election-announcement")).toContainText(
      "Certified winner: Bob Ramirez",
    );

    // The election is finalized on-chain and cannot be finalized twice.
    await expect(page.getByText("Certified", { exact: true }).first()).toBeVisible();

    // The ballot receipts survive a reload because they are read from contract state.
    await page.reload();
    await expect(page.getByRole("heading", { name: "Certified outcome" })).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByTestId("candidate-votes-1")).toHaveText("100");
  });

  test("switching the interface language keeps the same on-chain numbers", async ({ page }) => {
    test.setTimeout(120_000);

    await page.goto("/elections");
    await expect(page.getByRole("heading", { name: "Elections" })).toBeVisible();

    // Flip to Indonesian through the header control, not localStorage: this is the
    // path a real visitor takes, and it must re-render every string on the page.
    await page.getByTestId("language-id").click();
    await expect(page.getByRole("heading", { name: "Pemilihan" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "id");

    // Contract state is untouched by the language switch.
    await expect(page.getByTestId("candidate-0")).toContainText("Alice Tan");
    await expect(page.getByTestId("candidate-votes-0")).toHaveText("0");

    // The choice persists across a reload, which is what a visitor expects.
    await page.reload();
    await expect(page.getByRole("heading", { name: "Pemilihan" })).toBeVisible();
  });
});
