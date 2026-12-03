import { SiteHeader } from "@/components/site-header";
import { BottomNav } from "@/components/bottom-nav";

export default function PlainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="app app--plain">
        <SiteHeader showNav={false} />
        <main className="flex-1">{children}</main>
      </div>
      <BottomNav />
    </>
  );
}
