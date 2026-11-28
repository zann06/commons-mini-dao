import type { Metadata } from "next";
import { LandingView } from "@/components/landing/landing-view";

export const metadata: Metadata = {
  title: "COMMONS — Mini DAO governance, locally verifiable",
  description:
    "Open-source mini DAO platform: transparent proposals, snapshot token voting, timelocked treasury execution, and a sealed-tally election. Runs entirely on local Anvil.",
};

export default function LandingPage() {
  return <LandingView />;
}
