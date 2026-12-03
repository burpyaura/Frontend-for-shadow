export default function TitleLoading() {
  return (
    <div className="page-pad pb-6">
      <div className="h-48 animate-pulse rounded-[20px] bg-white/[0.04]" />
      <div className="mt-[-48px] flex gap-3 px-1">
        <div className="h-[132px] w-[92px] shrink-0 animate-pulse rounded-xl bg-white/5" />
      </div>
      <div className="mt-4 h-6 w-2/3 animate-pulse rounded bg-white/5" />
      <div className="mt-3 h-4 w-40 animate-pulse rounded bg-white/5" />
      <div className="mt-6 h-24 w-full animate-pulse rounded-xl bg-white/[0.04]" />
      <div className="mt-8 flex gap-3 overflow-hidden">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-[170px] w-[92px] shrink-0 animate-pulse rounded-xl bg-white/[0.04]"
          />
        ))}
      </div>
    </div>
  );
}
