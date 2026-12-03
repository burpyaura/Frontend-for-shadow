import { SiteHeader } from "@/components/site-header";
import { GenreChips } from "@/components/genre-chips";
import { BottomNav } from "@/components/bottom-nav";

export default function BrowseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="app">
        <SiteHeader />
        <GenreChips />
        <main className="flex-1">{children}</main>
      </div>
      <BottomNav />
    </>
  );
}
