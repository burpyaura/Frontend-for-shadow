import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = {
  title: "Library",
  description: "Your downloads, liked titles and appearance settings.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
