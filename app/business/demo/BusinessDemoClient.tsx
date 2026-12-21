"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import BikCalculatorDemo from "@/app/business/demo/BikCalculatorDemo";
import PersonaOpener, { type PersonaConfig, type PersonaId } from "@/app/business/demo/PersonaOpener";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { calculateFleetAudit } from "@/app/lib/business/tco";
import type { BusinessTowVehicle } from "@/app/lib/business/towVehicles";

type DemoMode = "fleet" | "bik" | "tow";
type PresetKey = "fleet" | "tow" | "sales";
type TowSourceMode = "catalogue" | "custom";

const PRESETS: Record<
  PresetKey,
  {
    label: string;
    vehicleCount: number;
    annualMilesPerVehicle: number;
    evEfficiencyMilesPerKwh: number;
    homeChargingShare: number;
    homeTariffPencePerKwh: number;
    publicTariffPencePerKwh: number;
    iceMpg: number;
    fuelPencePerLitre: number;
    towingShare: number;
    towingPenaltyPct: number;
    bikRatePct: number;
    avgP11dValueGbp: number;
    taxBand: 0.2 | 0.4 | 0.45;
  }
> = {
  fleet: {
    label: "Regional Fleet",
    vehicleCount: 15,
    annualMilesPerVehicle: 14000,
    evEfficiencyMilesPerKwh: 3.6,
    homeChargingShare: 0.75,
    homeTariffPencePerKwh: 7.5,
    publicTariffPencePerKwh: 65,
    iceMpg: 42,
    fuelPencePerLitre: 142,
    towingShare: 0.15,
    towingPenaltyPct: 0.42,
    bikRatePct: 4,
    avgP11dValueGbp: 46000,
    taxBand: 0.2,
  },
  tow: {
    label: "Caravan & Tow Heavy",
    vehicleCount: 8,
    annualMilesPerVehicle: 12000,
    evEfficiencyMilesPerKwh: 3.2,
    homeChargingShare: 0.8,
    homeTariffPencePerKwh: 7.5,
    publicTariffPencePerKwh: 72,
    iceMpg: 34,
    fuelPencePerLitre: 146,
    towingShare: 0.45,
    towingPenaltyPct: 0.45,
    bikRatePct: 5,
    avgP11dValueGbp: 56000,
    taxBand: 0.4,
  },
  sales: {
    label: "High-Mileage Reps",
    vehicleCount: 35,
    annualMilesPerVehicle: 26000,
    evEfficiencyMilesPerKwh: 3.9,
    homeChargingShare: 0.55,
    homeTariffPencePerKwh: 7.5,
    publicTariffPencePerKwh: 68,
    iceMpg: 46,
    fuelPencePerLitre: 142,
    towingShare: 0.05,
    towingPenaltyPct: 0.38,
    bikRatePct: 4,
    avgP11dValueGbp: 43000,
    taxBand: 0.2,
  },
};

function DemoQuerySync({
  onSync,
}: {
  onSync: (mode: DemoMode, preset?: PresetKey) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get("tab");
    const preset = searchParams.get("preset");
    const validPreset: PresetKey | undefined =
      preset === "fleet" || preset === "tow" || preset === "sales" ? preset : undefined;

    if (tab === "bik" || tab === "tow" || tab === "fleet") {
      onSync(tab, validPreset);
      return;
    }

    if (validPreset) {
      onSync("fleet", validPreset);
    }
  }, [searchParams, onSync]);

  return null;
}

export default function BusinessDemoClient({
  vehicles = [],
}: {
  vehicles: BusinessTowVehicle[];
}) {
  const [mode, setMode] = useState<DemoMode>("fleet");
  const [selectedPersona, setSelectedPersona] = useState<PersonaId | null>(null);
  const [openEmbedByDefault, setOpenEmbedByDefault] = useState(false);

  const [activePreset, setActivePreset] = useState<PresetKey>("fleet");
  const [showAdvanced, setShowAdvanced] = useState(true);

  const [vehicleCount, setVehicleCount] = useState(15);
  const [annualMilesPerVehicle, setAnnualMilesPerVehicle] = useState(14000);
  const [evEfficiencyMilesPerKwh, setEvEfficiencyMilesPerKwh] = useState(3.6);
  const [homeChargingShare, setHomeChargingShare] = useState(0.75);
  const [towingShare, setTowingShare] = useState(0.15);

  const [homeTariffPencePerKwh, setHomeTariffPencePerKwh] = useState(7.5);
  const [publicTariffPencePerKwh, setPublicTariffPencePerKwh] = useState(65);
  const [iceMpg, setIceMpg] = useState(42);
  const [fuelPencePerLitre, setFuelPencePerLitre] = useState(142);
  const [towingPenaltyPct, setTowingPenaltyPct] = useState(0.42);
  const [bikRatePct, setBikRatePct] = useState(4);
  const [avgP11dValueGbp, setAvgP11dValueGbp] = useState(46000);
  const [taxBand, setTaxBand] = useState<0.2 | 0.4 | 0.45>(0.2);

  // Showroom tow-check state (catalogue-first with custom fallback)
  const [towSourceMode, setTowSourceMode] = useState<TowSourceMode>(
    vehicles.length > 0 ? "catalogue" : "custom"
  );
  const [selectedVehicleSlug, setSelectedVehicleSlug] = useState<string>(
    vehicles[0]?.slug ?? ""
  );
  const [batteryKwh, setBatteryKwh] = useState<number>(vehicles[0]?.batteryKwh ?? 77);
  const [towEfficiency, setTowEfficiency] = useState<number>(
    vehicles[0]?.efficiencyMiPerKwh ?? 3.6
  );
  const [caravanMtplmKg, setCaravanMtplmKg] = useState(1500);
  const [towLegMiles, setTowLegMiles] = useState(120);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.slug === selectedVehicleSlug) ?? null,
    [vehicles, selectedVehicleSlug]
  );

  const handleVehicleSelect = (slug: string) => {
    setSelectedVehicleSlug(slug);
    const match = vehicles.find((v) => v.slug === slug);
    if (!match) return;
    setBatteryKwh(match.batteryKwh);
    setTowEfficiency(match.efficiencyMiPerKwh);
  };

  const applyPreset = useCallback((key: PresetKey) => {
    const p = PRESETS[key];
    setActivePreset(key);
    setVehicleCount(p.vehicleCount);
    setAnnualMilesPerVehicle(p.annualMilesPerVehicle);
    setEvEfficiencyMilesPerKwh(p.evEfficiencyMilesPerKwh);
    setHomeChargingShare(p.homeChargingShare);
    setHomeTariffPencePerKwh(p.homeTariffPencePerKwh);
    setPublicTariffPencePerKwh(p.publicTariffPencePerKwh);
    setIceMpg(p.iceMpg);
    setFuelPencePerLitre(p.fuelPencePerLitre);
    setTowingShare(p.towingShare);
    setTowingPenaltyPct(p.towingPenaltyPct);
    setBikRatePct(p.bikRatePct);
    setAvgP11dValueGbp(p.avgP11dValueGbp);
    setTaxBand(p.taxBand);
  }, []);

  const handleQuerySync = useCallback(
    (nextMode: DemoMode, preset?: PresetKey) => {
      setMode(nextMode);
      if (preset) {
        applyPreset(preset);
      }
    },
    [applyPreset]
  );

  const handlePersonaSelect = (persona: PersonaConfig) => {
    setSelectedPersona(persona.id);
    setMode(persona.targetTab);
    setOpenEmbedByDefault(Boolean(persona.openEmbedByDefault));
    if (persona.presetKey) {
      applyPreset(persona.presetKey);
    }
  };

  const result = useMemo(() => {
    const base = calculateFleetAudit({
      vehicleCount,
      annualMilesPerVehicle,
      evEfficiencyMilesPerKwh,
      homeChargingShare,
      homeTariffPencePerKwh,
      publicTariffPencePerKwh,
      iceMpg,
      fuelPencePerLitre,
      towingShare,
      towingPenaltyPct,
      bikRatePct,
      avgP11dValueGbp,
    });

    const adjustedBiK = avgP11dValueGbp * (bikRatePct / 100) * taxBand;
    const totalFleetBiK = adjustedBiK * vehicleCount;
    const blendedTariff =
      homeTariffPencePerKwh * homeChargingShare +
      publicTariffPencePerKwh * (1 - homeChargingShare);

    const towMultiplier = 1 - Math.min(0.75, Math.max(0, towingPenaltyPct));
    const effectiveEfficiency =
      Math.max(0.5, evEfficiencyMilesPerKwh) * (1 - towingShare) +
      Math.max(0.5, evEfficiencyMilesPerKwh) * towMultiplier * towingShare;

    const homeSpendGbp =
      ((base.totalAnnualMiles * homeChargingShare) / effectiveEfficiency) *
      (homeTariffPencePerKwh / 100);
    const publicSpendGbp =
      ((base.totalAnnualMiles * (1 - homeChargingShare)) / effectiveEfficiency) *
      (publicTariffPencePerKwh / 100);

    return {
      ...base,
      adjustedBiK,
      totalFleetBiK,
      blendedTariff,
      homeSpendGbp,
      publicSpendGbp,
    };
  }, [
    vehicleCount,
    annualMilesPerVehicle,
    evEfficiencyMilesPerKwh,
    homeChargingShare,
    homeTariffPencePerKwh,
    publicTariffPencePerKwh,
    iceMpg,
    fuelPencePerLitre,
    towingShare,
    towingPenaltyPct,
    bikRatePct,
    avgP11dValueGbp,
    taxBand,
  ]);

  const towCheck = useMemo(() => {
    const activeBattery =
      towSourceMode === "catalogue" && selectedVehicle
        ? selectedVehicle.batteryKwh
        : batteryKwh;
    const activeSoloEfficiency =
      towSourceMode === "catalogue" && selectedVehicle
        ? selectedVehicle.efficiencyMiPerKwh
        : towEfficiency;

    const massFactor = Math.min(0.18, Math.max(0, (caravanMtplmKg - 1000) / 10000));
    const effectivePenalty = Math.min(0.7, towingPenaltyPct + massFactor);
    const soloRangeMiles = activeBattery * activeSoloEfficiency;
    const towedEfficiency = Math.max(0.6, activeSoloEfficiency * (1 - effectivePenalty));
    const towedRangeMiles = activeBattery * towedEfficiency;
    const usable10To80RangeMiles = towedRangeMiles * 0.7;
    const rapidStopsNeeded = Math.max(
      0,
      Math.ceil((towLegMiles - towedRangeMiles * 0.85) / Math.max(30, usable10To80RangeMiles))
    );
    const rapidCostPer100MilesGbp = (100 / towedEfficiency) * (publicTariffPencePerKwh / 100);

    const exceedsTowLimit =
      towSourceMode === "catalogue" &&
      selectedVehicle?.towLimitKg !== null &&
      selectedVehicle?.towLimitKg !== undefined &&
      caravanMtplmKg > selectedVehicle.towLimitKg;

    return {
      activeBattery,
      activeSoloEfficiency,
      effectivePenalty,
      soloRangeMiles,
      towedEfficiency,
      towedRangeMiles,
      rapidStopsNeeded,
      rapidCostPer100MilesGbp,
      exceedsTowLimit,
    };
  }, [
    towSourceMode,
    selectedVehicle,
    batteryKwh,
    towEfficiency,
    caravanMtplmKg,
    publicTariffPencePerKwh,
    towLegMiles,
    towingPenaltyPct,
  ]);

  const fmtGbp = (n: number, decimals = 0) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    }).format(n);

  const exportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Mode", mode],
      ["Preset", PRESETS[activePreset].label],
      ["Fleet size", String(vehicleCount)],
      ["Annual miles per vehicle", String(annualMilesPerVehicle)],
      ["Total annual fleet miles", String(result.totalAnnualMiles)],
      ["Baseline EV efficiency (mi/kWh)", String(evEfficiencyMilesPerKwh)],
      ["Home charging share (%)", String(Math.round(homeChargingShare * 100))],
      ["Towing mileage share (%)", String(Math.round(towingShare * 100))],
      ["Towing efficiency penalty (%)", String(Math.round(towingPenaltyPct * 100))],
      ["Blended tariff (p/kWh)", result.blendedTariff.toFixed(1)],
      ["Effective EV cost (p/mi)", result.effectiveEvPencePerMile.toFixed(1)],
      ["ICE baseline cost (p/mi)", result.icePencePerMile.toFixed(1)],
      ["Annual EV energy spend (GBP)", result.annualEnergySpendGbp.toFixed(0)],
      ["Annual ICE fuel spend (GBP)", result.annualFuelSpendGbp.toFixed(0)],
      ["Estimated annual energy delta (GBP)", result.annualSavingsGbp.toFixed(0)],
      ["Estimated BiK per driver (GBP)", result.adjustedBiK.toFixed(0)],
      ["Estimated total fleet BiK (GBP)", result.totalFleetBiK.toFixed(0)],
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gridmiles-fleet-audit-${vehicleCount}-vehicles.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const spendSum = Math.max(1, result.homeSpendGbp + result.publicSpendGbp);
  const homeBarPct = Math.round((result.homeSpendGbp / spendSum) * 100);
  const savingsPositive = result.annualSavingsGbp >= 0;

  return (
    <SiteLayout variant="business">
      <Suspense fallback={null}>
        <DemoQuerySync onSync={handleQuerySync} />
      </Suspense>

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl"
        />

        <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/business" className="hover:text-teal-300">
                Business
              </Link>
              <span>/</span>
              <span className="text-slate-200">Audit Demo</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Interactive Fleet, Tow &amp; BiK Demo
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-300">
              Route by buyer role or switch directly between tariff-blended fleet audits, HR/BiK
              projections, and dealership towing checks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {mode === "fleet" && (
              <button
                type="button"
                onClick={exportCsv}
                className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-medium text-slate-100 transition hover:border-teal-400/50 hover:text-teal-200"
              >
                Export CSV
              </button>
            )}
            <Link
              href="/business#enquiry"
              className="rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-teal-300"
            >
              Request pilot audit
            </Link>
          </div>
        </div>

        <PersonaOpener selected={selectedPersona} onSelect={handlePersonaSelect} />

        <div className="mt-6 inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-900/70 p-1">
          <button
            type="button"
            onClick={() => setMode("fleet")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              mode === "fleet"
                ? "bg-teal-400 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Fleet &amp; Depot TCO
          </button>
          <button
            type="button"
            onClick={() => setMode("bik")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              mode === "bik"
                ? "bg-teal-400 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            HR &amp; BiK Calculator
          </button>
          <button
            type="button"
            onClick={() => setMode("tow")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              mode === "tow"
                ? "bg-teal-400 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Showroom Tow Check
          </button>
        </div>

        {mode === "bik" && (
          <div className="mt-6">
            <BikCalculatorDemo defaultOpenEmbed={openEmbedByDefault} />
          </div>
        )}

        {mode === "tow" && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
                  Showroom Tow Inputs
                </h2>
                <span className="font-mono text-xs text-slate-400">Dealership mode</span>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Vehicle source
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px]">
                    <button
                      type="button"
                      disabled={vehicles.length === 0}
                      onClick={() => setTowSourceMode("catalogue")}
                      className={`rounded-md px-2.5 py-1 font-medium transition disabled:opacity-40 ${
                        towSourceMode === "catalogue"
                          ? "bg-teal-400 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Vehicle DB
                    </button>
                    <button
                      type="button"
                      onClick={() => setTowSourceMode("custom")}
                      className={`rounded-md px-2.5 py-1 font-medium transition ${
                        towSourceMode === "custom"
                          ? "bg-teal-400 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Custom / Older MY
                    </button>
                  </div>
                </div>

                {towSourceMode === "catalogue" && vehicles.length > 0 && (
                  <div className="space-y-2">
                    <select
                      value={selectedVehicleSlug}
                      onChange={(e) => handleVehicleSelect(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                    >
                      {vehicles.map((v) => (
                        <option key={v.slug} value={v.slug}>
                          {v.label} ({v.batteryKwh} kWh · {v.efficiencyMiPerKwh.toFixed(1)} mi/kWh)
                        </option>
                      ))}
                    </select>
                    {selectedVehicle && (
                      <p className="text-[11px] text-slate-400">
                        {selectedVehicle.isCommunityBacked
                          ? "Using real-world community efficiency average"
                          : "Using catalogue baseline efficiency"}
                        {selectedVehicle.towLimitKg !== null
                          ? ` · Max tow: ${selectedVehicle.towLimitKg.toLocaleString()} kg`
                          : " · Tow limit not listed"}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {towSourceMode === "custom" && (
                <>
                  <SliderField
                    label="Usable battery pack"
                    valueDisplay={`${batteryKwh} kWh`}
                    min={50}
                    max={110}
                    step={1}
                    value={batteryKwh}
                    onChange={setBatteryKwh}
                  />
                  <SliderField
                    label="Solo efficiency"
                    valueDisplay={`${towEfficiency.toFixed(1)} mi/kWh`}
                    min={2.2}
                    max={4.8}
                    step={0.1}
                    value={towEfficiency}
                    onChange={setTowEfficiency}
                  />
                </>
              )}

              <SliderField
                label="Caravan MTPLM"
                valueDisplay={`${caravanMtplmKg.toLocaleString()} kg`}
                min={900}
                max={2500}
                step={50}
                value={caravanMtplmKg}
                onChange={setCaravanMtplmKg}
              />
              <SliderField
                label="Planned tow leg"
                valueDisplay={`${towLegMiles} miles`}
                min={40}
                max={300}
                step={10}
                value={towLegMiles}
                onChange={setTowLegMiles}
              />
              <NumberField
                label="Rapid charging tariff (p/kWh)"
                value={publicTariffPencePerKwh}
                step={1}
                onChange={setPublicTariffPencePerKwh}
              />
            </div>

            <div className="space-y-6 lg:col-span-7">
              {towCheck.exceedsTowLimit && selectedVehicle?.towLimitKg !== null && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  <strong>Tow rating check:</strong> {caravanMtplmKg.toLocaleString()} kg exceeds
                  the {selectedVehicle?.towLimitKg?.toLocaleString()} kg braked limit listed for{" "}
                  {selectedVehicle?.label}.
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <MetricCard
                  label="Solo estimated range"
                  value={`${Math.round(towCheck.soloRangeMiles)} mi`}
                  sub={`${towCheck.activeBattery} kWh @ ${towCheck.activeSoloEfficiency.toFixed(1)} mi/kWh`}
                />
                <MetricCard
                  label="Realistic towed range"
                  value={`${Math.round(towCheck.towedRangeMiles)} mi`}
                  sub={`${Math.round(towCheck.effectivePenalty * 100)}% combined derate`}
                  highlight
                />
                <MetricCard
                  label="Estimated rapid stops"
                  value={`${towCheck.rapidStopsNeeded}`}
                  sub={`For a ${towLegMiles}-mile leg (10–80% windows)`}
                />
                <MetricCard
                  label="Towed rapid cost / 100 mi"
                  value={fmtGbp(towCheck.rapidCostPer100MilesGbp, 2)}
                  sub={`${towCheck.towedEfficiency.toFixed(1)} mi/kWh @ ${publicTariffPencePerKwh}p`}
                />
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-white">Customer Tablet Briefing</h3>
                  <Link
                    href="/tools/towing"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 transition hover:text-teal-200"
                  >
                    Open GridMiles Towing Nav <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <p className="mt-2 text-xs leading-6 text-slate-300">
                  On a{" "}
                  {towSourceMode === "catalogue" && selectedVehicle
                    ? `${selectedVehicle.label} (${towCheck.activeBattery} kWh)`
                    : `${towCheck.activeBattery} kWh EV`}{" "}
                  towing a {caravanMtplmKg.toLocaleString()} kg outfit, expect roughly{" "}
                  {Math.round(towCheck.towedRangeMiles)} miles from 100% to 0%—plan your first
                  rapid top-up earlier than solo sat-nav estimates and keep noseweight and
                  crosswinds in mind.
                </p>
              </div>
            </div>
          </div>
        )}

        {mode === "fleet" && (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Presets:
              </span>
              {(Object.keys(PRESETS) as PresetKey[]).map((key) => {
                const active = activePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "border-teal-400 bg-teal-400/15 text-teal-200"
                        : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {PRESETS[key].label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
                    Core Assumptions
                  </h2>
                  <span className="font-mono text-xs text-slate-400">
                    {result.totalAnnualMiles.toLocaleString()} mi/yr total
                  </span>
                </div>

                <SliderField
                  label="Fleet size"
                  valueDisplay={`${vehicleCount} vehicles`}
                  min={1}
                  max={250}
                  step={1}
                  value={vehicleCount}
                  onChange={setVehicleCount}
                />
                <SliderField
                  label="Annual miles / vehicle"
                  valueDisplay={annualMilesPerVehicle.toLocaleString()}
                  min={4000}
                  max={40000}
                  step={1000}
                  value={annualMilesPerVehicle}
                  onChange={setAnnualMilesPerVehicle}
                />
                <SliderField
                  label="Baseline EV efficiency"
                  valueDisplay={`${evEfficiencyMilesPerKwh.toFixed(1)} mi/kWh`}
                  min={2.0}
                  max={5.0}
                  step={0.1}
                  value={evEfficiencyMilesPerKwh}
                  onChange={setEvEfficiencyMilesPerKwh}
                />
                <SliderField
                  label="Home charging share"
                  valueDisplay={`${Math.round(homeChargingShare * 100)}%`}
                  min={0}
                  max={1}
                  step={0.05}
                  value={homeChargingShare}
                  onChange={setHomeChargingShare}
                />
                <SliderField
                  label="Towing mileage share"
                  valueDisplay={`${Math.round(towingShare * 100)}%`}
                  min={0}
                  max={0.8}
                  step={0.05}
                  value={towingShare}
                  onChange={setTowingShare}
                />

                <div className="border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAdvanced((v) => !v)}
                    className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-teal-300"
                  >
                    <span>Tariff, ICE &amp; BiK Parameters</span>
                    <span>{showAdvanced ? "Hide" : "Show"}</span>
                  </button>

                  {showAdvanced && (
                    <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                      <NumberField
                        label="Home tariff (p/kWh)"
                        value={homeTariffPencePerKwh}
                        step={0.5}
                        onChange={setHomeTariffPencePerKwh}
                      />
                      <NumberField
                        label="Public rapid (p/kWh)"
                        value={publicTariffPencePerKwh}
                        step={1}
                        onChange={setPublicTariffPencePerKwh}
                      />
                      <NumberField
                        label="ICE baseline (MPG)"
                        value={iceMpg}
                        step={1}
                        onChange={setIceMpg}
                      />
                      <NumberField
                        label="Fuel price (p/litre)"
                        value={fuelPencePerLitre}
                        step={1}
                        onChange={setFuelPencePerLitre}
                      />
                      <NumberField
                        label="Tow penalty (%)"
                        value={Math.round(towingPenaltyPct * 100)}
                        step={1}
                        onChange={(v) =>
                          setTowingPenaltyPct(Math.min(75, Math.max(0, v)) / 100)
                        }
                      />
                      <NumberField
                        label="BiK rate (%)"
                        value={bikRatePct}
                        step={1}
                        onChange={setBikRatePct}
                      />
                      <NumberField
                        label="Avg P11D (£)"
                        value={avgP11dValueGbp}
                        step={1000}
                        onChange={setAvgP11dValueGbp}
                      />
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-slate-400">
                          Driver tax band
                        </label>
                        <select
                          value={taxBand}
                          onChange={(e) =>
                            setTaxBand(Number(e.target.value) as 0.2 | 0.4 | 0.45)
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                        >
                          <option value={0.2}>20% Basic rate</option>
                          <option value={0.4}>40% Higher rate</option>
                          <option value={0.45}>45% Additional rate</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6 lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <MetricCard
                    label="Annual EV energy"
                    value={fmtGbp(result.annualEnergySpendGbp)}
                    sub={`Blended tariff: ${result.blendedTariff.toFixed(1)}p/kWh`}
                  />
                  <MetricCard
                    label="Annual ICE fuel"
                    value={fmtGbp(result.annualFuelSpendGbp)}
                    sub={`Baseline: ${iceMpg} MPG @ ${fuelPencePerLitre}p/L`}
                  />
                  <MetricCard
                    label="Estimated annual delta"
                    value={fmtGbp(result.annualSavingsGbp)}
                    sub={
                      savingsPositive
                        ? "Projected energy reduction vs. ICE"
                        : "EV costs more than ICE"
                    }
                    highlight={savingsPositive}
                  />
                  <MetricCard
                    label="Effective EV cost"
                    value={`${result.effectiveEvPencePerMile.toFixed(1)}p/mi`}
                    sub={`Unadjusted: ${result.blendedEvPencePerMile.toFixed(1)}p/mi`}
                  />
                  <MetricCard
                    label="ICE baseline cost"
                    value={`${result.icePencePerMile.toFixed(1)}p/mi`}
                    sub="Fuel only (excludes maintenance)"
                  />
                  <MetricCard
                    label="Illustrative BiK / driver"
                    value={fmtGbp(result.adjustedBiK)}
                    sub={`${fmtGbp(result.totalFleetBiK)} total across ${vehicleCount} drivers`}
                  />
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-white">EV Energy Spend Split</h2>
                    <span className="text-xs text-slate-400">
                      Home {fmtGbp(result.homeSpendGbp)} ({homeBarPct}%) · Public{" "}
                      {fmtGbp(result.publicSpendGbp)} ({100 - homeBarPct}%)
                    </span>
                  </div>

                  <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="bg-teal-400 transition-all duration-200"
                      style={{ width: `${homeBarPct}%` }}
                    />
                    <div
                      className="bg-amber-400/80 transition-all duration-200"
                      style={{ width: `${100 - homeBarPct}%` }}
                    />
                  </div>

                  <p className="mt-4 text-xs leading-5 text-slate-400">
                    Illustrative scoping tool only. Towing derates reflect sustained aerodynamic
                    and mass penalties; final fleet tenders should validate duty cycles and
                    SMR/lease terms.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <SiteFooter variant="business" />
    </SiteLayout>
  );
}

function SliderField({
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-300">{label}</span>
        <strong className="font-mono text-xs text-white">{valueDisplay}</strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-teal-400"
      />
    </label>
  );
}

function NumberField({
  label,
  value,
  step,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-medium text-slate-400">{label}</label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
      />
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        highlight
          ? "border-teal-400/50 bg-teal-500/10"
          : "border-slate-800 bg-slate-900/70"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1.5 text-xs text-slate-400">{sub}</p>
    </div>
  );
}
