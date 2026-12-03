import type { Metadata } from "next";
import { RecentlyViewed } from "@/components/recently-viewed";

export const metadata: Metadata = {
  title: "Recently Viewed",
  description: "Pick up where you left off with your recent watches.",
};

export default function TrendingPage() {
  return <RecentlyViewed />;
}
