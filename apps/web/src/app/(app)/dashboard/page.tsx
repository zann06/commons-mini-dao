import type { Metadata } from "next";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Live governance overview for the COMMONS demo DAO.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
