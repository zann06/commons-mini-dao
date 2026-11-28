import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProposalDetailView } from "./proposal-detail-view";

export const metadata: Metadata = {
  title: "Proposal",
  description: "Inspect and vote on a COMMONS governance proposal.",
};

export default async function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  return <ProposalDetailView id={id} />;
}
