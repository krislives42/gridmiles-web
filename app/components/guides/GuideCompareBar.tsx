"use client";

import { useState } from "react";
import Link from "next/link";

import { Vehicle } from "@/app/types/vehicle";

export function useGuideCompare(vehicles: Vehicle[]) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  const toggleCompare = (
    e: React.MouseEvent<HTMLButtonElement>,
    slug: string
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 2) {
        return [prev[1], slug];
      }
      return [...prev, slug];
    });
  };

  const clearCompare = () => setSelectedSlugs([]);

  const selectedVehicles = selectedSlugs
    .map((slug) => vehicles.find((v) => v.slug === slug))
    .filter((v): v is Vehicle => Boolean(v));

  return {
    selectedSlugs,
    selectedVehicles,
    toggleCompare,
    clearCompare,
  };
}

export function GuideCompareButton({
  isSelected,
  onToggle,
}: {
  isSelected: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-[96px] cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-center text-xs font-semibold transition ${
        isSelected
          ? "border-cyan-400 bg-cyan-500 text-black hover:bg-cyan-400"
          : "border-slate-600 bg-slate-800 text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
      }`}
    >
      {isSelected ? "✓ Selected" : "+ Compare"}
    </button>
  );
}

export default function GuideCompareBar({
  selectedVehicles,
  onClear,
}: {
  selectedVehicles: Vehicle[];
  onClear: () => void;
}) {
  if (selectedVehicles.length === 0) return null;

  const compareHref =
    selectedVehicles.length === 2
      ? `/compare/${selectedVehicles[0].slug}-vs-${selectedVehicles[1].slug}`
      : "/compare";

  return (
    <div className="fixed inset-x-0 bottom-4 z-50 mx-auto max-w-2xl px-4">
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-cyan-500/40 bg-slate-950/95 p-4 shadow-2xl shadow-black/50 backdrop-blur sm:flex-row">
        <div className="flex flex-wrap items-center gap-2 text-sm text-white">
          <span className="font-semibold text-cyan-400">Compare:</span>
          {selectedVehicles.map((v, i) => (
            <span key={v.slug} className="inline-flex items-center gap-1.5">
              {i === 1 && <span className="text-slate-500">vs</span>}
              <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium">
                {v.make} {v.model}
              </span>
            </span>
          ))}
          {selectedVehicles.length === 1 && (
            <span className="text-xs text-slate-400">
              Select 1 more car to compare
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:text-white"
          >
            Clear
          </button>

          <Link
            href={compareHref}
            aria-disabled={selectedVehicles.length < 2}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              selectedVehicles.length === 2
                ? "bg-cyan-500 text-black hover:bg-cyan-400"
                : "pointer-events-none bg-slate-800 text-slate-500"
            }`}
          >
            Compare Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
