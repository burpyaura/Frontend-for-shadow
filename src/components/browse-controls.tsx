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
    <div className="flex items-center gap-2">
      <ArrowUpDown className="size-4 text-zinc-500" />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-48 rounded-full border-white/10 bg-white/5 text-sm text-zinc-200">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent className="border-white/10 bg-[#101014] text-zinc-200">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
