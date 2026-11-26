"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function SortSelect({
  value,
  options,
}: {
  value: string;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function onChange(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", next);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: true });
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5 pl-1">
      <ArrowUpDown className="size-3.5 text-zinc-500" />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="chip w-auto gap-1.5 px-3">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent className="sort-menu border-white/10 bg-[#101014] text-xs text-zinc-200">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="text-xs">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
