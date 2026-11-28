import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CreateProposalView } from "./create-proposal-view";

export const metadata: Metadata = {
  title: "Create proposal",
  description: "Publish a proposal to the COMMONS demo governor.",
};

export default async function CreateProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== "demo") notFound();
  return <CreateProposalView />;
}
