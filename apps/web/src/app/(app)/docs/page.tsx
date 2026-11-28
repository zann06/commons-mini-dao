import type { Metadata } from "next";
import { DocsView } from "./docs-view";

export const metadata: Metadata = {
  title: "Docs",
  description: "Setup, governance rules, contract details, and limitations for COMMONS.",
};

export default function DocsPage() {
  return <DocsView />;
}
