import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return <article className="page-pad policy-page"><h1 className="page-title">Privacy policy</h1><p>Shadow Play stores your display name, preferences, viewing history, liked titles and saved downloads in your browser. This information stays on your device and is not associated with an account.</p><p>Movie and television information is provided by TMDB. When you browse or search, requests are sent to the services needed to provide that content. You can clear locally stored library data at any time from the Library page.</p></article>;
}
