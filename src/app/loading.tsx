import { RowSkeleton } from "@/components/skeletons";

export default function HomeLoading() {
  return (
    <div>
      <div className="h-[78vh] min-h-[520px] w-full animate-pulse bg-gradient-to-b from-zinc-900 to-[#07070a]" />
      <div className="flex flex-col gap-12 py-12">
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  );
}
