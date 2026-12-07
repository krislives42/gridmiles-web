"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  saveUserGarageAction,
  type GarageVehicleOption,
  type UserGarageProfile,
} from "@/app/actions/garage";
import { tariffs } from "@/app/lib/tariffs";
import type { EfficiencyScenario } from "@/app/lib/efficiency";

export interface GarageVehicleMeta extends GarageVehicleOption {
  towingCapacityKg?: number | null;
  efficiencyMiPerKwh?: number | null;
}

interface GarageSettingsCardProps {
  vehicles: GarageVehicleMeta[];
  initialGarage: UserGarageProfile | null;
}

export default function GarageSettingsCard({
  vehicles,
  initialGarage,
}: GarageSettingsCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [primarySlug, setPrimarySlug] = useState(
    initialGarage?.primaryVehicleSlug ?? ""
  );
  const [secondarySlug, setSecondarySlug] = useState(
    initialGarage?.secondaryVehicleSlug ?? ""
  );
  const [homeTariffId, setHomeTariffId] = useState(
    initialGarage?.homeTariffId ?? "eon-next-drive"
  );
  const [customHomePence, setCustomHomePence] = useState(
    initialGarage?.customHomePence !== null &&
      initialGarage?.customHomePence !== undefined
      ? String(initialGarage.customHomePence)
      : ""
  );
  const [defaultScenario, setDefaultScenario] = useState<EfficiencyScenario>(
    initialGarage?.defaultScenario ?? "solo"
  );
  const [towedWeightKg, setTowedWeightKg] = useState<number>(
    initialGarage?.towedWeightKg || 1450
  );
  const [rigName, setRigName] = useState(initialGarage?.rigName ?? "");

  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const tariffKeys = Object.keys(tariffs);
  const isTowing =
    defaultScenario === "caravan" || defaultScenario === "trailer";

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.slug === primarySlug) ?? null,
    [vehicles, primarySlug]
  );

  // Resolve off-peak tariff rate for live p/mile estimate
  const effectivePencePerKwh = useMemo(() => {
    if (homeTariffId === "Custom") {
      const parsed = Number(customHomePence);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
    const tariffObj = (tariffs as Record<string, unknown>)[homeTariffId];
    if (typeof tariffObj === "number") return tariffObj;
    if (tariffObj && typeof tariffObj === "object") {
      const candidate =
        (tariffObj as { offPeakPence?: number; offPeakRate?: number; rate?: number })
          .offPeakPence ??
        (tariffObj as { offPeakRate?: number }).offPeakRate ??
        (tariffObj as { rate?: number }).rate;
      if (typeof candidate === "number") return candidate;
    }
    return null;
  }, [homeTariffId, customHomePence]);

  const estHomePencePerMile =
    selectedVehicle?.efficiencyMiPerKwh && effectivePencePerKwh !== null
      ? (effectivePencePerKwh / selectedVehicle.efficiencyMiPerKwh).toFixed(1)
      : null;

  const towCapacity = selectedVehicle?.towingCapacityKg ?? null;
  const isOverTowLimit =
    isTowing && towCapacity !== null && towedWeightKg > towCapacity;
  const isZeroTowRated = isTowing && towCapacity === 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const payload: UserGarageProfile = {
      primaryVehicleSlug: primarySlug || null,
      secondaryVehicleSlug: secondarySlug || null,
      homeTariffId,
      customHomePence:
        homeTariffId === "Custom" && customHomePence.trim() !== ""
          ? Number(customHomePence)
          : null,
      defaultScenario,
      towedWeightKg: isTowing ? towedWeightKg : 0,
      rigName: isTowing && rigName.trim() !== "" ? rigName.trim() : null,
    };

    startTransition(async () => {
      const res = await saveUserGarageAction(payload);
      if (res.ok) {
        setStatusMessage({
          type: "success",
          text: "✔ Garage settings saved. Your EV, tariff, and tow defaults will auto-fill across calculators and route tools.",
        });
        router.refresh();
      } else {
        setStatusMessage({
          type: "error",
          text: res.error ?? "Failed to save garage settings.",
        });
      }
    });
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            Default Setup
          </span>
          <h2 className="text-lg font-semibold text-white">
            My EV &amp; Towing Garage
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Save your household EVs, home smart tariff, and caravan/trailer
            weights to pre-fill the Cost Calculator, Route Estimator, and
            Efficiency Logs.
          </p>
        </div>

        {/* Live Telemetry Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {estHomePencePerMile && (
            <span className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300">
              ⚡ ~{estHomePencePerMile}p / mile at home
            </span>
          )}
          {selectedVehicle && towCapacity !== null && (
            <span className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300">
              Max Tow:{" "}
              <strong className="text-white">
                {towCapacity > 0
                  ? `${towCapacity.toLocaleString()} kg`
                  : "Not rated"}
              </strong>
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="mt-5 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Primary EV */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Primary Electric Vehicle
            </label>
            <select
              value={primarySlug}
              onChange={(e) => setPrimarySlug(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="">— None selected —</option>
              {vehicles.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.make} {v.model} {v.variant}
                </option>
              ))}
            </select>
          </div>

          {/* Secondary EV */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Second Household EV{" "}
              <span className="text-slate-500">(Optional)</span>
            </label>
            <select
              value={secondarySlug}
              onChange={(e) => setSecondarySlug(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="">— None —</option>
              {vehicles.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.make} {v.model} {v.variant}
                </option>
              ))}
            </select>
          </div>

          {/* Home Electricity Tariff */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Home Electricity Tariff
            </label>
            <select
              value={homeTariffId}
              onChange={(e) => setHomeTariffId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              {tariffKeys.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Tariff Rate */}
          {homeTariffId === "Custom" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Custom Off-Peak Rate (p/kWh)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                required
                placeholder="e.g. 7.0"
                value={customHomePence}
                onChange={(e) => setCustomHomePence(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          )}

          {/* Default Load / Towing Setup */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Default Driving / Towing Setup
            </label>
            <select
              value={defaultScenario}
              onChange={(e) =>
                setDefaultScenario(e.target.value as EfficiencyScenario)
              }
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="solo">🚗 Solo Driving</option>
              <option value="roof_box">🧳 Roof Box / Bikes</option>
              <option value="trailer">🛻 Box / Utility Trailer</option>
              <option value="caravan">🏕️ Touring Caravan</option>
            </select>
          </div>
        </div>

        {/* Expandable Caravan / Trailer Section */}
        {isTowing && (
          <div className="space-y-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-amber-200">
                  {defaultScenario === "caravan"
                    ? "Caravan Make & Model"
                    : "Trailer Description"}{" "}
                  <span className="text-amber-200/60">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder={
                    defaultScenario === "caravan"
                      ? "e.g. Swift Conqueror 530"
                      : "e.g. Brian James Box Trailer"
                  }
                  value={rigName}
                  onChange={(e) => setRigName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label className="font-medium text-amber-200">
                    MTPLM / Laden Weight (kg)
                  </label>
                  <span className="font-bold text-amber-300">
                    {towedWeightKg.toLocaleString()} kg
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={250}
                    max={2500}
                    step={25}
                    value={towedWeightKg}
                    onChange={(e) => setTowedWeightKg(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                  <input
                    type="number"
                    min={250}
                    max={3500}
                    step={5}
                    value={towedWeightKg}
                    onChange={(e) => setTowedWeightKg(Number(e.target.value))}
                    className="h-10 w-24 shrink-0 rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-center text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Live Tow Compatibility Alert */}
            {selectedVehicle && towCapacity !== null && (
              <div
                className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                  isZeroTowRated || isOverTowLimit
                    ? "border-red-500/40 bg-red-500/10 text-red-200"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                }`}
              >
                {isZeroTowRated ? (
                  <>
                    ⚠️ The{" "}
                    <strong>
                      {selectedVehicle.make} {selectedVehicle.model}
                    </strong>{" "}
                    is not homologated for braked towing in the UK.
                  </>
                ) : isOverTowLimit ? (
                  <>
                    ⚠️ <strong>Exceeds tow limit:</strong> Your saved laden
                    weight ({towedWeightKg.toLocaleString()} kg) is{" "}
                    {(towedWeightKg - towCapacity).toLocaleString()} kg over the{" "}
                    {selectedVehicle.make} {selectedVehicle.model}&apos;s{" "}
                    {towCapacity.toLocaleString()} kg braked limit.
                  </>
                ) : (
                  <>
                    ✔ <strong>Within tow limit:</strong>{" "}
                    {(towCapacity - towedWeightKg).toLocaleString()} kg headroom
                    below the {selectedVehicle.make} {selectedVehicle.model}
                    &apos;s {towCapacity.toLocaleString()} kg max braked rating.
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <div className="text-xs">
            {statusMessage && (
              <span
                className={
                  statusMessage.type === "success"
                    ? "text-emerald-400"
                    : "text-red-400"
                }
              >
                {statusMessage.text}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="h-10 shrink-0 cursor-pointer rounded-xl bg-cyan-600 px-5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
          >
            {isPending ? "Saving Garage..." : "Save Garage Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
