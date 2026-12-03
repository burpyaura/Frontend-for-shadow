import type { Metadata } from "next";
import { DownloadsView } from "@/components/downloads-view";

export const metadata: Metadata = {
  title: "Downloads",
  description: "Titles you saved for offline watching.",
};

export default function DownloadsPage() {
  return <DownloadsView />;
}
