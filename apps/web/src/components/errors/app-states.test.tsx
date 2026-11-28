import { describe, expect, it, vi } from "vitest";
import { fireEvent, render as rtlRender, screen } from "@testing-library/react";
import { I18nProvider } from "@/lib/i18n";
import { RouteError } from "@/components/errors/route-error";
import WorkspaceLoading from "@/app/(app)/loading";
import RootLoading from "@/app/loading";

/**
 * App-level states: the error boundary bodies and the route loading skeletons.
 *
 * They live in one file because they are one concern — what the shell shows when a page
 * is not showing itself — and they share the same i18n-wrapped render helper.
 */
function render(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => <I18nProvider initialLocale="en">{children}</I18nProvider>,
  });
}

describe("RouteError", () => {
  it("offers a retry that calls reset, plus a way back to the dashboard", () => {
    const reset = vi.fn();
    render(<RouteError error={new Error("execution reverted: ResultsSealed")} reset={reset} />);

    expect(screen.getByText("This page hit an error")).toBeInTheDocument();
    // The raw revert reason is surfaced, which is the only useful debugging signal.
    expect(screen.getByText("execution reverted: ResultsSealed")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledTimes(1);

    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("renders in Indonesian when the locale is Indonesian", () => {
    rtlRender(<RouteError error={new Error("boom")} reset={() => {}} />, {
      wrapper: ({ children }) => <I18nProvider initialLocale="id">{children}</I18nProvider>,
    });

    expect(screen.getByText("Halaman ini kena error")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Coba lagi" })).toBeInTheDocument();
  });

  it("cannot cover the screen when it renders inside the app shell", () => {
    render(<RouteError error={new Error("boom")} reset={() => {}} />);
    expect(screen.getByTestId("error-state").parentElement?.className).not.toContain(
      "min-h-screen",
    );
  });

  it("covers the screen when it is the root boundary", () => {
    render(<RouteError error={new Error("boom")} reset={() => {}} fullPage />);
    expect(screen.getByTestId("error-state").parentElement?.className).toContain("min-h-screen");
  });
});

describe("WorkspaceLoading", () => {
  it("announces the load to assistive tech and marks the region busy", () => {
    render(<WorkspaceLoading />);

    expect(screen.getByTestId("workspace-loading")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading the page");
  });
});

describe("RootLoading", () => {
  it("renders the brand header and a busy region", () => {
    render(<RootLoading />);

    expect(screen.getByTestId("root-loading")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("link", { name: /COMMONS/i })).toBeInTheDocument();
  });
});
