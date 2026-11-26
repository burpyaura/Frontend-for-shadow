import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-32 text-center">
      <p className="brand-text text-7xl font-black">404</p>
      <h1 className="text-2xl font-bold text-white">Lost in the dark</h1>
      <p className="text-sm leading-relaxed text-zinc-400">
        This title doesn’t exist — or it never did. Head back and pick something
        from the trending shelf.
      </p>
      <Link
        href="/"
        className="brand-gradient flex h-11 items-center rounded-full px-6 text-sm font-bold text-black transition hover:brightness-110"
      >
        Back to home
      </Link>
    </div>
  );
}
