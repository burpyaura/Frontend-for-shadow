"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasInAppHistory } from "@/components/route-tracker";

export function BackButton({
  className = "back-button",
  label = "Go back",
  fallbackHref = "/",
}: {
  className?: string;
  label?: string;
  fallbackHref?: string;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={() => {
        if (hasInAppHistory()) router.back();
        else router.push(fallbackHref);
      }}
    >
      <ArrowLeft aria-hidden />
    </button>
  );
}
