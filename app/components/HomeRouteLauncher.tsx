"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Vehicle } from "@/app/types/vehicle";

interface HomeRouteLauncherProps {
  vehicles: Vehicle[];
}

export default function HomeRouteLauncher({ vehicles }: HomeRouteLauncherProps) {
  const router = useRouter();

  const sortedVehicles = useMemo(
    () =>
      [...vehicles].sort((a, b) => {
        const makeCmp = a.make.localeCompare(b.make);
        if (makeCmp !== 0) return makeCmp;
        const modelCmp = a.model.localeCompare(b.model);
        if (modelCmp !== 0) return modelCmp;
        return (a.variant ?? "").localeCompare(b.variant ?? "");
      }),
    [vehicles]
  );

  const makes = useMemo(
    () => Array.from(new Set(sortedVehicles.map((v) => v.make))),
    [sortedVehicles]
  );

  const defaultVehicle =
    sortedVehicles.find((v) => v.slug === "kia-ev6-gt") ?? sortedVehicles[0];

  const [selectedMake, setSelectedMake] = useState(
    defaultVehicle?.make ?? makes[0] ?? ""
  );
  const [vehicleSlug, setVehicleSlug] = useState(defaultVehicle?.slug ?? "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [scenario, setScenario] = useState<"solo" | "caravan">("solo");

  const modelsForMake = useMemo(
    () => sortedVehicles.filter((v) => v.make === selectedMake),
    [sortedVehicles, selectedMake]
  );

  const handleMakeChange = (nextMake: string) => {
    setSelectedMake(nextMake);
    const firstModel = sortedVehicles.find((v) => v.make === nextMake);
    setVehicleSlug(firstModel?.slug ?? "");
  };

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (vehicleSlug) params.set("vehicle", vehicleSlug);
    if (from.trim()) params.set("from", from.trim());
    if (to.trim()) params.set("to", to.trim());
    params.set("scenario", scenario);
    if (scenario === "caravan") params.set("weight", "1450");

    router.push(`/route-estimator?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleLaunch}
      className="rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-6 shadow-xl shadow-cyan-950/30"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Live UK Trip &amp; Towing Planner
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-white">
            Test a Real UK Journey
          </h2>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
          Free • No Sign-Up
        </span>
      </div>

      <div className="space-y-3.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Manufacturer
            </label>
            <select
              value={selectedMake}
              onChange={(e) => handleMakeChange(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {makes.map((make) => (
                <option key={make} value={make}>
                  {make}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Model &amp; Variant
            </label>
            <select
              value={vehicleSlug}
              onChange={(e) => setVehicleSlug(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {modelsForMake.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.model} {v.variant}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Start Postcode / Town
            </label>
            <input
              type="text"
              placeholder="e.g. MK3 5RL"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Destination Postcode / Town
            </label>
            <input
              type="text"
              placeholder="e.g. DT6 6AR"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">
            Load Profile
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setScenario("solo")}
              className={`cursor-pointer rounded-xl border py-2.5 text-xs font-semibold transition ${
                scenario === "solo"
                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }`}
            >
              🚗 Solo Driving
            </button>
            <button
              type="button"
              onClick={() => setScenario("caravan")}
              className={`cursor-pointer rounded-xl border py-2.5 text-xs font-semibold transition ${
                scenario === "caravan"
                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }`}
            >
              🏕️ Touring Caravan
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="mt-1 h-11 w-full cursor-pointer rounded-xl bg-cyan-500 px-5 text-sm font-bold text-black transition hover:bg-cyan-400"
        >
          Map Route &amp; Rapid Chargers →
        </button>
      </div>
    </form>
  );
}
