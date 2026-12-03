export default function ImmersiveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app app--immersive">
      <main className="flex-1">{children}</main>
    </div>
  );
}
