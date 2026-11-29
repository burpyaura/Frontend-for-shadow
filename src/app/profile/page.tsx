import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Shadow Play profile, downloads and liked titles.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
