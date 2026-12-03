import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return <article className="page-pad policy-page"><h1 className="page-title">Terms</h1><p>Shadow Play is provided for personal, informational use. Availability and metadata may change without notice.</p><p>Movie and television metadata is provided by TMDB. Shadow Play does not host or distribute the titles shown in the app and is not endorsed or certified by TMDB.</p></article>;
}
