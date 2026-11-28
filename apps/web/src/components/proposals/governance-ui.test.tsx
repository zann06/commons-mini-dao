import { describe, expect, it } from "vitest";
import { render as rtlRender, screen } from "@testing-library/react";
import { parseEther } from "viem";
import { I18nProvider } from "@/lib/i18n";
import { ProposalStatusBadge, proposalStateVariant } from "@/components/proposals/proposal-status";
import { VoteBar } from "@/components/proposals/vote-bar";
import { ApprovalMeter, QuorumMeter } from "@/components/proposals/governance-meters";
import { PROPOSAL_STATE_LABEL } from "@/lib/constants";

/**
 * These components read their copy from the dictionary, so every render needs a
 * provider. The locale is pinned to English so the assertions below stay literal.
 */
function render(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => <I18nProvider initialLocale="en">{children}</I18nProvider>,
  });
}

describe("ProposalStatusBadge", () => {
  it("renders the on-chain state label", () => {
    render(<ProposalStatusBadge state={2} testId="proposal-state" />);
    expect(screen.getByTestId("proposal-state")).toHaveTextContent("Passed");
  });

  it("renders a loading state when the state is unknown", () => {
    render(<ProposalStatusBadge state={undefined} />);
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("maps every contract state to a distinct variant", () => {
    expect(proposalStateVariant(0)).toBe("violet");
    expect(proposalStateVariant(1)).toBe("danger");
    expect(proposalStateVariant(2)).toBe("success");
    expect(proposalStateVariant(3)).toBe("warning");
    expect(proposalStateVariant(4)).toBe("neutral");
  });

  it("labels every state the governor can return", () => {
    for (const state of [0, 1, 2, 3, 4]) {
      render(<ProposalStatusBadge state={state} />);
      expect(screen.getByText(PROPOSAL_STATE_LABEL[state])).toBeInTheDocument();
    }
  });
});

describe("VoteBar", () => {
  it("renders a proportional bar and a legend from snapshot tallies", () => {
    render(
      <VoteBar
        forVotes={parseEther("100")}
        againstVotes={parseEther("60")}
        abstainVotes={parseEther("40")}
      />,
    );

    expect(
      screen.getByRole("img", {
        name: "Votes: For 100, Against 60, Abstain 40 CMNS",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("60")).toBeInTheDocument();
    expect(screen.getByText("40")).toBeInTheDocument();
  });

  it("renders an empty bar when no votes have been cast", () => {
    render(<VoteBar forVotes={0n} againstVotes={0n} abstainVotes={0n} showLegend={false} />);
    const bar = screen.getByRole("img");
    expect(bar.childElementCount).toBe(0);
  });
});

describe("QuorumMeter", () => {
  it("shows participation against the on-chain quorum requirement", () => {
    render(
      <QuorumMeter
        participation={parseEther("200")}
        quorumRequired={parseEther("100")}
        quorumReached
      />,
    );
    expect(screen.getByText("200 / 100 CMNS")).toBeInTheDocument();
    expect(screen.getByText("Quorum reached.")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("explains that abstain counts toward quorum when it is not reached", () => {
    render(
      <QuorumMeter
        participation={parseEther("40")}
        quorumRequired={parseEther("100")}
        quorumReached={false}
      />,
    );
    expect(screen.getByText(/For \+ Against \+ Abstain count toward quorum/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
  });
});

describe("ApprovalMeter", () => {
  it("computes approval from For + Against only", () => {
    render(
      <ApprovalMeter
        forVotes={parseEther("100")}
        againstVotes={parseEther("60")}
        approvalBps={6_250n}
        thresholdBps={5_000n}
        approvalReached
      />,
    );
    expect(screen.getByText("62.5% / 50% needed")).toBeInTheDocument();
    expect(screen.getByText(/Abstain does not count toward approval/)).toBeInTheDocument();
  });

  it("flags a tally with no decisive votes", () => {
    render(
      <ApprovalMeter
        forVotes={0n}
        againstVotes={0n}
        approvalBps={0n}
        thresholdBps={5_000n}
        approvalReached={false}
      />,
    );
    expect(screen.getByText(/No For\/Against votes/)).toBeInTheDocument();
  });
});
