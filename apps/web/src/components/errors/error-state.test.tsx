import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorState } from "@/components/errors/error-state";

/**
 * The error surface must stay usable when the theme itself is unavailable, so these
 * tests check content and structure only — never the `.panel` filter classes that
 * `global-error.tsx` cannot rely on.
 */
describe("ErrorState", () => {
  it("renders the title, body and retry action", () => {
    render(
      <ErrorState
        hand="something snapped"
        title="This page hit an error"
        body="Nothing was sent to the chain."
        actions={<button type="button">Try again</button>}
      />,
    );

    expect(screen.getByRole("heading", { name: "This page hit an error" })).toBeInTheDocument();
    expect(screen.getByText("Nothing was sent to the chain.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("shows the error detail and the production digest when present", () => {
    render(
      <ErrorState
        title="Broken"
        body="Body"
        detail="execution reverted: ResultsSealed"
        digest="1234567890"
        detailLabel="Error detail"
        digestLabel="Digest"
      />,
    );

    expect(screen.getByText("execution reverted: ResultsSealed")).toBeInTheDocument();
    expect(screen.getByText("Digest: 1234567890")).toBeInTheDocument();
  });

  it("omits the detail block when there is no message", () => {
    render(<ErrorState title="Broken" body="Body" detailLabel="Error detail" />);
    expect(screen.queryByText("Error detail")).not.toBeInTheDocument();
  });
});
