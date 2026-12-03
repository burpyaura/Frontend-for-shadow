export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app app--search">
      <main className="flex-1">{children}</main>
    </div>
  );
}
