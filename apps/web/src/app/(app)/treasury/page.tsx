import type { Metadata } from "next";
import { TreasuryView } from "./treasury-view";

export const metadata: Metadata = {
  title: "Treasury",
  description: "Inspect the governor-controlled COMMONS demo treasury.",
};

export default function TreasuryPage() {
  return <TreasuryView />;
}
