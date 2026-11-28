import type { Metadata } from "next";
import { ExploreView } from "./explore-view";

export const metadata: Metadata = {
  title: "Explore",
  description: "Discover the COMMONS local demo DAO.",
};

export default function ExplorePage() {
  return <ExploreView />;
}
