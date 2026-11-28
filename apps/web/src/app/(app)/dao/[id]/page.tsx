import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DaoOverviewView } from "./dao-overview-view";

export const metadata: Metadata = {
  title: "Demo DAO",
  description: "Governance overview for the COMMONS demo DAO.",
};

export default async function DaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== "demo") notFound();
  return <DaoOverviewView />;
}
