import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LiveRegion } from "@/components/ui/live-region";

/**
 * The live region is the only voice the app has for numbers that change on their own.
 * These assertions pin the ARIA contract, because a silently broken region looks
 * identical to a working one in every screenshot.
 */
describe("LiveRegion", () => {
  it("exposes a polite status region that announces its whole contents", () => {
    render(<LiveRegion testId="announce">2 ballots cast</LiveRegion>);

    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "true");
    expect(region).toHaveTextContent("2 ballots cast");
    expect(region).toHaveAttribute("data-testid", "announce");
  });

  it("switches to an alert region for assertive announcements", () => {
    render(<LiveRegion mode="assertive">Transaction reverted</LiveRegion>);

    const region = screen.getByRole("alert");
    expect(region).toHaveAttribute("aria-live", "assertive");
  });

  it("is hidden from sighted users", () => {
    render(<LiveRegion testId="announce">hidden</LiveRegion>);
    expect(screen.getByTestId("announce")).toHaveClass("sr-only");
  });
});
