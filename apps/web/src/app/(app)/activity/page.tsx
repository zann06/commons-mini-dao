import type { Metadata } from "next";
import { ActivityView } from "./activity-view";

export const metadata: Metadata = {
  title: "Activity",
  description: "On-chain event history for the COMMONS demo DAO.",
};

export default function ActivityPage() {
  return <ActivityView />;
}
