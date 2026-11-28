import type { Metadata } from "next";
import { ElectionsView } from "./elections-view";

export const metadata: Metadata = {
  title: "Elections",
  description:
    "Token-weighted plurality election with snapshot voting power, sealed tallies, and permissionless finalization.",
};

export default function ElectionsPage() {
  return <ElectionsView />;
}
