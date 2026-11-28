import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProposalsView } from "./proposals-view";

export const metadata: Metadata = {
  title: "Proposals",
  description: "Browse and filter COMMONS governance proposals.",
};

export default async function ProposalsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== "demo") notFound();
  return <ProposalsView />;
}
