"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function BackLink() {
  const searchParams = useSearchParams();

  const source = searchParams.get("source");

  const href =
    source === "compare"
      ? "/compare"
      : source === "recommend"
      ? "/recommend"
      : source === "vehicle-hub"
      ? "/vehicle-hub"
      : "/";

  const text =
    source === "compare"
      ? "← Back to Compare"
      : source === "recommend"
      ? "← Back to Recommendations"
      : source === "vehicle-hub"
      ? "← Back to Vehicle Hub"
      : "← Back to Home";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition mb-6"
    >
      {text}
    </Link>
  );
}