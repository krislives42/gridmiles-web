"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CalculatorFaq from "./CalculatorFaq";

import { Vehicle } from "@/app/types/vehicle";
import TariffCard, { Tariff } from "../components/TariffCard";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import {
  EfficiencyScenario,
  EfficiencyWeather,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";
import { submitEfficiencyAction } from "@/app/actions/efficiency";
import { getUserGarageAction } from "@/app/actions/garage";

// ============================================================================
// TYPES & CONSTANTS
// Update presets, benchmark assumptions, or dropdown options here.
// ============================================================================

export interface HomeCharger {
  id: string;
  slug: string;
  brand: string;
  name: string;
  power_kw: number;
  tethered_available: boolean;
  solar_compatible: boolean;
  tier: string;
  unit_price_gbp: number | null;
  typical_installed_gbp: number;
  grant_eligible_amount_gbp: number;
  compatible_tariff_slugs: string[];
  best_for: string | null;
  notes: string | null;
  official_url: string;
  last_verified_at?: string;
  affiliate_enabled?: boolean;
}

type CalculatorClientProps = {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
  tariffs: Tariff[];
  homeChargers: HomeCharger[];
  initialTariffSlug?: string;
  initialVehicleSlug?: string;
};

const SCENARIO_OPTIONS: { value: EfficiencyScenario; label: string }[] = [
  { value: "solo", label: "Solo Driving" },
  { value: "caravan", label: "Towing Caravan" },
  { value: "trailer", label: "Towing Trailer" },
  { value: "roof_box", label: "Roof Box / Rack" },
];

const WEATHER_OPTIONS: { value: EfficiencyWeather; label: string }[] = [
  { value: "mild", label: "Mild & Dry (12°C+)" },
  { value: "cold", label: "Cold / Winter (<7°C)" },
  { value: "wet_windy", label: "Wet & Windy" },
];

// Quick-select preset buttons
const MILEAGE_PRESETS = [6000, 9000, 12000, 18000];
const OWNERSHIP_YEARS_OPTIONS = [1, 3, 4, 5];

// Petrol comparison baseline (45 mpg @ £1.42/L)
const PETROL_MPG = 45;
const PETROL_PRICE_PER_LITRE = 1.42;
const LITRES_PER_UK_GALLON = 4.546;

// Tesla Supercharger public rate defaults (p/kWh)
const TESLA_MEMBER_RATE = 35; // Automatic for Tesla owners (no £8.99/mo fee)
const TESLA_NON_MEMBER_RATE = 48; // Off-peak / open-access non-Tesla rate

function CalculatorInner({
  vehicles,
  efficiencySummaries = {},
  tariffs,
  homeChargers,
  initialTariffSlug,
  initialVehicleSlug,
}: CalculatorClientProps) {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("vehicle") ?? initialVehicleSlug ?? null;

  // --------------------------------------------------------------------------
  // 1. CALCULATOR MODE
  // "exploring" = Buying/ICE owners (shows charger install, grant & petrol vs EV)
  // "renewal"   = Existing EV owners (shows renewal quote vs market & stay/switch)
  // --------------------------------------------------------------------------
  const [calcMode, setCalcMode] = useState<"exploring" | "renewal">("exploring");

  // --------------------------------------------------------------------------
  // 2. VEHICLE SELECTION STATE
  // --------------------------------------------------------------------------
  const defaultVehicle =
    vehicles.find((v) => v.slug === initialSlug) ??
    vehicles.find((v) => v.slug === "byd-dolphin-comfort") ??
    vehicles[0];

  const [selectedManufacturer, setSelectedManufacturer] = useState(
    defaultVehicle?.make ?? "BYD"
  );
  const [selectedVehicleSlug, setSelectedVehicleSlug] = useState(
    defaultVehicle?.slug ?? ""
  );
  const [garageApplied, setGarageApplied] = useState(false);

  // --------------------------------------------------------------------------
  // 3. DRIVING, CHARGING & PUBLIC RATE STATE
  // --------------------------------------------------------------------------
  const [annualMiles, setAnnualMiles] = useState("9000");
  const [publicRate, setPublicRate] = useState(
    defaultVehicle?.make.toLowerCase() === "tesla" ? TESLA_MEMBER_RATE : 79
  );
  const [homePercentage, setHomePercentage] = useState(90);
  const [overnightPercentage, setOvernightPercentage] = useState(90);

  // --------------------------------------------------------------------------
  // 4. TARIFF & RENEWAL QUOTE STATE (from Supabase `tariffs` table)
  // --------------------------------------------------------------------------
  const defaultTariffSlug =
    tariffs.find((t) => t.slug === initialTariffSlug)?.slug ??
    tariffs.find((t) => t.slug === "eon-next-drive-smart")?.slug ??
    tariffs[0]?.slug ??
    "custom";

  const [selectedTariff, setSelectedTariff] = useState<string>(defaultTariffSlug);
  const [customDayRate, setCustomDayRate] = useState(31);
  const [customNightRate, setCustomNightRate] = useState(7);

  // Existing user's current / renewal tariff quote (used in "renewal" mode)
  const [renewalDayRate, setRenewalDayRate] = useState(28.5);
  const [renewalNightRate, setRenewalNightRate] = useState(7.5);
  const [renewalStandingCharge, setRenewalStandingCharge] = useState(55);

  // Optional non-EV household usage (catches high peak rates / standing charges)
  const [includeHouseUsage, setIncludeHouseUsage] = useState(false);
  const [houseAnnualKWh, setHouseAnnualKWh] = useState(2700);

  // Optional Road Tax (VED) & Insurance estimate (off by default to keep energy math pure)
  const [includeTaxAndInsurance, setIncludeTaxAndInsurance] = useState(false);
  const [annualVedGbp, setAnnualVedGbp] = useState(200);
  const [annualInsuranceGbp, setAnnualInsuranceGbp] = useState(545);
  const [petrolAnnualVedGbp, setPetrolAnnualVedGbp] = useState(200);

  // --------------------------------------------------------------------------
  // 5. HOME CHARGER & £500 OZEV GRANT STATE (from Supabase `home_chargers`)
  // --------------------------------------------------------------------------
  const [hasHomeCharger, setHasHomeCharger] = useState(true);
  const [selectedChargerSlug, setSelectedChargerSlug] = useState<string>(
    homeChargers[0]?.slug ?? "ohme-home-pro"
  );
  const [customChargerPrice, setCustomChargerPrice] = useState<string>("");
  const [eligibleForGrant, setEligibleForGrant] = useState(false);
  const [ownershipYears, setOwnershipYears] = useState<number>(3);

  // --------------------------------------------------------------------------
  // 6. CUSTOM EFFICIENCY & COMMUNITY LOG SUBMISSION STATE
  // --------------------------------------------------------------------------
  const [useCustomEfficiency, setUseCustomEfficiency] = useState(false);
  const [customEfficiency, setCustomEfficiency] = useState("4");
  const [submitMeta, setSubmitMeta] = useState<{
    authenticated?: boolean;
    potentialPoints?: number;
  } | null>(null);
  const [scenario, setScenario] = useState<EfficiencyScenario>("solo");
  const [towedWeightKg, setTowedWeightKg] = useState("");
  const [weather, setWeather] = useState<EfficiencyWeather>("mild");
  const [distanceMiles, setDistanceMiles] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [efficiencyShared, setEfficiencyShared] = useState(false);

  // --------------------------------------------------------------------------
  // EFFECTS: URL PARAM SYNC, GARAGE HYDRATION & FORM RESET
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!initialSlug) return;
    const matched = vehicles.find((v) => v.slug === initialSlug);
    if (matched) {
      setSelectedManufacturer(matched.make);
      setSelectedVehicleSlug(matched.slug);
      if (matched.make.toLowerCase() === "tesla") {
        setPublicRate((prev) =>
          prev === TESLA_NON_MEMBER_RATE || prev === 79
            ? TESLA_MEMBER_RATE
            : prev
        );
      }
    }
  }, [initialSlug, vehicles]);

  // Hydrate saved user garage defaults on mount
  useEffect(() => {
    let active = true;

    getUserGarageAction().then(({ garage }) => {
      if (!active || !garage) return;

      if (!initialSlug && garage.primaryVehicleSlug) {
        const savedCar = vehicles.find(
          (v) => v.slug === garage.primaryVehicleSlug
        );
        if (savedCar) {
          setSelectedManufacturer(savedCar.make);
          setSelectedVehicleSlug(savedCar.slug);
          if (savedCar.make.toLowerCase() === "tesla") {
            setPublicRate((prev) =>
              prev === TESLA_NON_MEMBER_RATE || prev === 79
                ? TESLA_MEMBER_RATE
                : prev
            );
          }
        }
      }

      if (garage.homeTariffId) {
        const normalizedId = garage.homeTariffId
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");

        if (normalizedId === "custom") {
          setSelectedTariff("custom");
          if (
            garage.customHomePence !== null &&
            garage.customHomePence !== undefined
          ) {
            setCustomNightRate(garage.customHomePence);
          }
        } else {
          const matchedTariff = tariffs.find(
            (t) =>
              t.slug === garage.homeTariffId ||
              t.name.toLowerCase().replace(/[^a-z0-9]/g, "") === normalizedId ||
              t.slug.replace(/[^a-z0-9]/g, "") === normalizedId
          );
          if (matchedTariff) {
            setSelectedTariff(matchedTariff.slug);
          }
        }
      }

      if (garage.defaultScenario) {
        setScenario(garage.defaultScenario);
      }

      if (garage.towedWeightKg && garage.towedWeightKg > 0) {
        setTowedWeightKg(String(garage.towedWeightKg));
      }

      setGarageApplied(true);
    });

    return () => {
      active = false;
    };
  }, [initialSlug, vehicles, tariffs]);

  useEffect(() => {
    setEfficiencyShared(false);
    setSubmitError(null);
  }, [
    selectedVehicleSlug,
    customEfficiency,
    scenario,
    towedWeightKg,
    weather,
    distanceMiles,
  ]);

  // --------------------------------------------------------------------------
  // DERIVED VEHICLE & HANDLERS
  // --------------------------------------------------------------------------
  const vehicle =
    vehicles.find((v) => v.slug === selectedVehicleSlug) ?? defaultVehicle;

  if (!vehicle) return null;

  const isTesla = vehicle.make.toLowerCase() === "tesla";

  const publicRatePresets = [
    {
      label: isTesla ? "Tesla Supercharger (Member)" : "Tesla / Off-Peak",
      rate: isTesla ? TESLA_MEMBER_RATE : TESLA_NON_MEMBER_RATE,
    },
    { label: "Supermarket", rate: 65 },
    { label: "Motorway Rapid", rate: 79 },
  ];

  const manufacturers = [...new Set(vehicles.map((v) => v.make))].sort();
  const manufacturerVehicles = vehicles
    .filter((v) => v.make === selectedManufacturer)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );

  const updateUrlParam = (slug: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("vehicle", slug);
    window.history.replaceState(null, "", url.toString());
  };

  const handleManufacturerChange = (newMake: string) => {
    setSelectedManufacturer(newMake);
    const firstForMake = vehicles
      .filter((v) => v.make === newMake)
      .sort((a, b) =>
        `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
      )[0];

    if (firstForMake) {
      setSelectedVehicleSlug(firstForMake.slug);
      setUseCustomEfficiency(false);
      updateUrlParam(firstForMake.slug);
    }

    // Auto-switch the Tesla Supercharger preset when toggling Tesla
    const switchingToTesla = newMake.toLowerCase() === "tesla";
    if (
      switchingToTesla &&
      (publicRate === TESLA_NON_MEMBER_RATE || publicRate === 79)
    ) {
      setPublicRate(TESLA_MEMBER_RATE);
    } else if (!switchingToTesla && publicRate === TESLA_MEMBER_RATE) {
      setPublicRate(TESLA_NON_MEMBER_RATE);
    }
  };

  const handleVehicleChange = (newSlug: string) => {
    setSelectedVehicleSlug(newSlug);
    setUseCustomEfficiency(false);
    updateUrlParam(newSlug);
  };

  // Community real-world efficiency
  const communitySummary = efficiencySummaries[vehicle.slug];
  const communityDisplayAvg =
    communitySummary?.soloAverage ?? communitySummary?.overallAverage ?? null;

  const effectiveEfficiency = useCustomEfficiency
    ? Math.max(0.1, Number(customEfficiency) || 4)
    : (vehicle.efficiency ?? 4);

  const isTowingScenario = scenario === "caravan" || scenario === "trailer";

  const applyCommunityEfficiency = (avg: number) => {
    setUseCustomEfficiency(true);
    setCustomEfficiency(avg.toFixed(1));
  };

  const handleToggleCustomEfficiency = (checked: boolean) => {
    setUseCustomEfficiency(checked);
    if (checked) {
      const seedValue = communityDisplayAvg ?? vehicle.efficiency ?? 4;
      setCustomEfficiency(seedValue.toFixed(1));
    }
  };

  const submitEfficiency = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitEfficiencyAction({
      vehicleSlug: vehicle.slug,
      efficiency: effectiveEfficiency,
      scenario,
      towedWeightKg:
        isTowingScenario && towedWeightKg ? Number(towedWeightKg) : null,
      weather,
      distanceMiles: distanceMiles ? Number(distanceMiles) : null,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error ?? "Unable to save efficiency data.");
      return;
    }

    setEfficiencyShared(true);
    setSubmitMeta({
      authenticated: result.authenticated,
      potentialPoints: result.potentialPoints,
    });
  };

  // --------------------------------------------------------------------------
  // CORE CALCULATIONS
  // All tariff, household usage, renewal, charger, tax/insurance & grant math.
  // --------------------------------------------------------------------------
  const currentTariff = tariffs.find((t) => t.slug === selectedTariff);

  const dayRate =
    selectedTariff === "custom" || !currentTariff
      ? customDayRate
      : currentTariff.unit_rate_peak;
  const nightRate =
    selectedTariff === "custom" || !currentTariff
      ? customNightRate
      : (currentTariff.unit_rate_offpeak ?? currentTariff.unit_rate_peak);
  const activeStandingCharge =
    selectedTariff === "custom" || !currentTariff
      ? renewalStandingCharge
      : currentTariff.standing_charge;

  // EV energy split
  const miles = Math.max(0, Number(annualMiles) || 0);
  const annualKWh = miles / effectiveEfficiency;
  const homeKWh = annualKWh * (homePercentage / 100);
  const publicKWh = annualKWh - homeKWh;
  const overnightKWh = homeKWh * (overnightPercentage / 100);
  const daytimeKWh = homeKWh - overnightKWh;

  const overnightCost = overnightKWh * (nightRate / 100);
  const daytimeCost = daytimeKWh * (dayRate / 100);
  const publicCost = publicKWh * (publicRate / 100);
  const evOnlyEnergyCost = overnightCost + daytimeCost + publicCost;

  // Optional non-EV household usage + standing charge
  const standingChargeCost = includeHouseUsage
    ? (activeStandingCharge / 100) * 365
    : 0;
  const houseDayCost = includeHouseUsage
    ? houseAnnualKWh * (dayRate / 100)
    : 0;
  const houseElectricityCost = houseDayCost + standingChargeCost;

  const annualEnergyCost = evOnlyEnergyCost + houseElectricityCost;

  // Optional Road Tax (VED) & Insurance estimate
  const evVedAndInsuranceCost = includeTaxAndInsurance
    ? Math.max(0, annualVedGbp) + Math.max(0, annualInsuranceGbp)
    : 0;

  // Renewal quote baseline (used in "renewal" mode for Stay vs. Switch)
  const renewalEvCost =
    overnightKWh * (renewalNightRate / 100) +
    daytimeKWh * (renewalDayRate / 100) +
    publicKWh * (publicRate / 100);
  const renewalEnergyCost =
    renewalEvCost +
    (includeHouseUsage
      ? houseAnnualKWh * (renewalDayRate / 100) +
        (renewalStandingCharge / 100) * 365
      : 0);

  // Home charger & OZEV grant math (only applied in "exploring" mode)
  const effectiveHasCharger = calcMode === "renewal" ? true : hasHomeCharger;
  const selectedCharger =
    homeChargers.find((c) => c.slug === selectedChargerSlug) ?? homeChargers[0];
  const baseChargerCost =
    customChargerPrice !== ""
      ? Math.max(0, Number(customChargerPrice) || 0)
      : (selectedCharger?.typical_installed_gbp ?? 999);
  const grantDiscount =
    !effectiveHasCharger && eligibleForGrant
      ? Math.min(
          baseChargerCost * 0.75,
          selectedCharger?.grant_eligible_amount_gbp ?? 500
        )
      : 0;
  const netChargerUpfront = effectiveHasCharger
    ? 0
    : Math.max(0, baseChargerCost - grantDiscount);
  const annualisedChargerCost = netChargerUpfront / ownershipYears;

  const annualTotalCost =
    annualEnergyCost + annualisedChargerCost + evVedAndInsuranceCost;
  const monthlyCost = annualTotalCost / 12;

  // Break-even estimate for home charger vs. 100% public charging at `publicRate`
  const allPublicAnnualCost = annualKWh * (publicRate / 100);
  const annualChargerSavingVsPublic = allPublicAnnualCost - evOnlyEnergyCost;
  const chargerPaybackMonths =
    !effectiveHasCharger &&
    netChargerUpfront > 0 &&
    annualChargerSavingVsPublic > 0
      ? Math.ceil((netChargerUpfront / annualChargerSavingVsPublic) * 12)
      : null;

  // Keep p/mile strictly as EV fuel/energy cost so comparisons stay fair
  const energyCostPerMile = miles > 0 ? evOnlyEnergyCost / miles : 0;
  const petrolFuelOnly =
    (miles / PETROL_MPG) * LITRES_PER_UK_GALLON * PETROL_PRICE_PER_LITRE;
  const petrolEquivalent =
    petrolFuelOnly +
    (includeHouseUsage ? houseElectricityCost : 0) +
    (includeTaxAndInsurance
      ? Math.max(0, petrolAnnualVedGbp) + Math.max(0, annualInsuranceGbp)
      : 0);
  const annualSavingVsPetrol = petrolEquivalent - annualTotalCost;
  const annualSavingVsRenewal = renewalEnergyCost - annualEnergyCost;

  // Rank all Supabase tariffs using the exact same user profile (+ house usage if toggled)
  const rankedTariffs = tariffs
    .map((t) => {
      const tNight = t.unit_rate_offpeak ?? t.unit_rate_peak;
      const tEvCost =
        overnightKWh * (tNight / 100) +
        daytimeKWh * (t.unit_rate_peak / 100) +
        publicKWh * (publicRate / 100);
      const tHouseCost = includeHouseUsage
        ? houseAnnualKWh * (t.unit_rate_peak / 100) +
          (t.standing_charge / 100) * 365
        : 0;
      return { tariff: t, estAnnual: tEvCost + tHouseCost };
    })
    .sort((a, b) => a.estAnnual - b.estAnnual);

  const bestTariff = rankedTariffs[0];
  const tariffSaving = bestTariff
    ? Math.max(0, annualEnergyCost - bestTariff.estAnnual)
    : 0;

  // Chargers compatible with the currently selected tariff
  const compatibleChargers = homeChargers.filter((c) =>
    c.compatible_tariff_slugs?.includes(selectedTariff)
  );
  const suggestedChargers =
    compatibleChargers.length > 0 ? compatibleChargers : homeChargers;

  const overnightShare = (homePercentage * overnightPercentage) / 100;
  const daytimeShare = homePercentage - overnightShare;
  const publicShare = 100 - homePercentage;

  const petrolSublineParts = [
    `At ${PETROL_MPG} mpg & £${PETROL_PRICE_PER_LITRE}/L`,
    includeHouseUsage
    ? `£${houseElectricityCost.toFixed(0)}/yr house elec`
    : null,
    includeTaxAndInsurance ? "VED & insurance" : null,
  ].filter(Boolean);
  
  const evCostSublineParts = [
  `~£${monthlyCost.toFixed(0)} / month`,
  !effectiveHasCharger
    ? `£${annualisedChargerCost.toFixed(0)}/yr charger`
    : null,
  includeHouseUsage
    ? `£${houseElectricityCost.toFixed(0)}/yr house elec`
    : null,
  includeTaxAndInsurance
    ? `£${evVedAndInsuranceCost.toFixed(0)}/yr tax & insurance`
    : null,
].filter(Boolean);

  // ==========================================================================
  // RENDER
  // ==========================================================================
  return (
    <SiteLayout>
      <div className="space-y-10">
        {/* Page Header */}
        <div>
          <h1 className="mb-3 text-4xl font-bold sm:text-5xl">
            Know Exactly What Your EV Costs To Run
          </h1>
          <p className="max-w-3xl text-slate-400">
            Whether you&apos;re switching from petrol or comparing your next
            energy renewal, model real UK smart tariffs, public charging, home
            charger installs, and the £500 OZEV grant.
          </p>
        </div>

        {/* Mode Toggle: New/ICE Buyer vs. Existing EV Tariff Renewal */}
        <div className="flex w-fit rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setCalcMode("exploring")}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition ${
              calcMode === "exploring"
                ? "bg-cyan-500 text-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Buying / Exploring an EV
          </button>
          <button
            type="button"
            onClick={() => setCalcMode("renewal")}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition ${
              calcMode === "renewal"
                ? "bg-cyan-500 text-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Tariff Renewal / Existing EV
          </button>
        </div>

        {/* Main Calculator Grid */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <div className="grid items-start gap-8 lg:grid-cols-2">
            {/* LEFT COLUMN: 1. Vehicle & Efficiency -> 2. Tariff Selector */}
            <div className="space-y-5">
              {/* Vehicle Selectors */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Manufacturer
                  </label>
                  <select
                    value={selectedManufacturer}
                    onChange={(e) => handleManufacturerChange(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                  >
                    {manufacturers.map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Model &amp; Variant
                  </label>
                  <select
                    value={selectedVehicleSlug}
                    onChange={(e) => handleVehicleChange(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                  >
                    {manufacturerVehicles.map((v) => (
                      <option key={v.slug} value={v.slug}>
                        {v.model} {v.variant}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Vehicle Baseline & Community Efficiency Card */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-300">
                      Vehicle Baseline
                    </span>
                    {garageApplied && (
                      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                        🚙 Garage loaded
                      </span>
                    )}
                  </div>

                  {communityDisplayAvg !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        applyCommunityEfficiency(communityDisplayAvg)
                      }
                      className="cursor-pointer rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      Real-World: {communityDisplayAvg.toFixed(2)} mi/kWh (
                      {communitySummary.validSubmissions}) — Apply
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3 text-sm sm:grid-cols-5">
                  <div>
                    <div className="text-slate-500">Efficiency</div>
                    <div className="font-medium">
                      {effectiveEfficiency.toFixed(1)} mi/kWh
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Battery</div>
                    <div className="font-medium">
                      {vehicle.batterySize ?? "N/A"} kWh
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Range</div>
                    <div className="font-medium">
                      {vehicle.rangeReal ?? "N/A"} mi
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Towing</div>
                    <div className="font-medium">
                      {vehicle.towLimit !== null
                        ? `${vehicle.towLimit}kg`
                        : "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Power</div>
                    <div className="font-medium">
                      {vehicle.powerBhp ?? "N/A"} bhp
                    </div>
                  </div>
                </div>

                {/* Custom Efficiency & Share Form */}
                <div className="mt-4 rounded-xl bg-slate-900 p-4">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={useCustomEfficiency}
                      onChange={(e) =>
                        handleToggleCustomEfficiency(e.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-600 bg-slate-900"
                    />
                    <span className="text-sm font-medium">
                      Use real-world / custom efficiency
                    </span>
                  </label>

                  {useCustomEfficiency && (
                    <div className="mt-4 space-y-4">
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          step="0.1"
                          min="0.5"
                          max="8.0"
                          value={customEfficiency}
                          onChange={(e) => setCustomEfficiency(e.target.value)}
                          className="w-28 rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
                        />
                        <span className="text-sm text-slate-400">mi/kWh</span>
                      </div>

                      <div className="border-t border-slate-800 pt-4">
                        {!efficiencyShared ? (
                          <div className="space-y-4">
                            <div className="text-sm font-medium">
                              Share this result with the GridMiles community?
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <select
                                value={scenario}
                                onChange={(e) =>
                                  setScenario(
                                    e.target.value as EfficiencyScenario
                                  )
                                }
                                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                              >
                                {SCENARIO_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={weather}
                                onChange={(e) =>
                                  setWeather(
                                    e.target.value as EfficiencyWeather
                                  )
                                }
                                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                              >
                                {WEATHER_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              {isTowingScenario && (
                                <input
                                  type="number"
                                  min="0"
                                  max="3500"
                                  placeholder="Towed weight (kg)"
                                  value={towedWeightKg}
                                  onChange={(e) =>
                                    setTowedWeightKg(e.target.value)
                                  }
                                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                                />
                              )}
                              <input
                                type="number"
                                min="1"
                                max="2000"
                                placeholder="Distance (miles)"
                                value={distanceMiles}
                                onChange={(e) =>
                                  setDistanceMiles(e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                              />
                            </div>
                            {submitError && (
                              <p className="text-xs text-red-400">
                                {submitError}
                              </p>
                            )}
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs text-slate-500">
                                Anonymous contribution
                              </span>
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={submitEfficiency}
                                className="cursor-pointer rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500 disabled:opacity-50"
                              >
                                {isSubmitting
                                  ? "Sharing..."
                                  : "Share My Efficiency"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-amber-300">
                            ⏳ Submitted for verification
                            {submitMeta?.authenticated &&
                            submitMeta.potentialPoints
                              ? ` • +${submitMeta.potentialPoints} pts pending`
                              : ""}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  <Link
                    href={`/vehicles/${vehicle.slug}`}
                    className="text-cyan-400 hover:text-cyan-300"
                  >
                    View Vehicle Profile →
                  </Link>
                  <Link
                    href={`/compare?vehicle=${vehicle.slug}`}
                    className="text-slate-400 hover:text-white"
                  >
                    Compare This EV →
                  </Link>
                </div>
              </div>

              {/* Tariff Selector Card */}
              <TariffCard
                tariffs={tariffs}
                selectedTariff={selectedTariff}
                setSelectedTariff={setSelectedTariff}
                customDayRate={customDayRate}
                setCustomDayRate={setCustomDayRate}
                customNightRate={customNightRate}
                setCustomNightRate={setCustomNightRate}
              />
            </div>

            {/* RIGHT COLUMN: 3. Usage -> 4. Charging Mix -> 5. Household Usage -> 6. Tax/Insurance -> 7. Renewal OR Charger/Grant */}
            <div className="space-y-5">
              {/* Annual Mileage */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-medium">Annual Mileage</label>
                  <div className="flex flex-wrap gap-1.5">
                    {MILEAGE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAnnualMiles(String(preset))}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs transition ${
                          Number(annualMiles) === preset
                            ? "bg-cyan-600 text-white"
                            : "bg-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min="0"
                  value={annualMiles}
                  onChange={(e) => setAnnualMiles(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                />
              </div>

              {/* Public Charging Rate (with dynamic Tesla member pricing) */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-medium">
                    Public Charging Cost (p/kWh)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {publicRatePresets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPublicRate(preset.rate)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs transition ${
                          publicRate === preset.rate
                            ? "bg-cyan-600 text-white"
                            : "bg-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {preset.label} ({preset.rate}p)
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min="0"
                  value={publicRate}
                  onChange={(e) => setPublicRate(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                />
                {isTesla && (
                  <p className="mt-1.5 text-xs text-cyan-400">
                    ✓ Tesla owner Supercharger rate applied — no £8.99/mo
                    membership needed.
                  </p>
                )}
              </div>

              {/* Charging Mix Sliders */}
              <div className="space-y-5 rounded-xl border border-slate-800 bg-slate-950 p-5">
                <div className="text-sm font-medium text-slate-300">
                  Your Charging Mix
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Charged at home</span>
                    <span className="font-semibold text-cyan-400">
                      {homePercentage}% Home / {100 - homePercentage}% Public
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={homePercentage}
                    onChange={(e) => setHomePercentage(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div
                  className={`border-t border-slate-800/80 pt-4 ${
                    homePercentage === 0 ? "opacity-50" : ""
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-300">
                      Of home charging, overnight
                    </span>
                    <span className="font-semibold text-amber-400">
                      {overnightPercentage}% Off-Peak
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    disabled={homePercentage === 0}
                    value={overnightPercentage}
                    onChange={(e) =>
                      setOvernightPercentage(Number(e.target.value))
                    }
                    className="w-full accent-amber-500 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Optional Whole-Home Usage & Standing Charge Toggle */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={includeHouseUsage}
                    onChange={(e) => setIncludeHouseUsage(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                  />
                  <div className="text-xs">
                    <div className="font-medium text-white">
                      Include non-EV household electricity &amp; standing charge
                    </div>
                    <div className="mt-0.5 text-slate-400">
                      Applied to both EV and petrol totals for a fair
                      comparison; spots suppliers with cheap night rates but
                      high daytime or standing charges.
                    </div>
                  </div>
                </label>

                {includeHouseUsage && (
                  <div className="mt-3 flex items-center gap-3 border-t border-slate-800 pt-3">
                    <label className="text-xs text-slate-400">
                      House usage (kWh/yr):
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={houseAnnualKWh}
                      onChange={(e) =>
                        setHouseAnnualKWh(Math.max(0, Number(e.target.value)))
                      }
                      className="h-9 w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                    />
                    <span className="text-xs text-slate-500">
                      (UK avg ~2,700)
                    </span>
                  </div>
                )}
              </div>

              {/* Optional Road Tax (VED) & Insurance Estimate */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={includeTaxAndInsurance}
                    onChange={(e) =>
                      setIncludeTaxAndInsurance(e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                  />
                  <div className="text-xs">
                    <div className="font-medium text-white">
                      Include Road Tax (VED) &amp; insurance estimate
                    </div>
                    <div className="mt-0.5 text-slate-400">
                      Adds annual ownership costs on top of energy. Does not
                      affect EV Energy Cost / Mile or tariff rankings.
                    </div>
                  </div>
                </label>

                {includeTaxAndInsurance && (
                  <div className="mt-3 space-y-3 border-t border-slate-800 pt-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          EV Road Tax / VED (£/yr)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={annualVedGbp}
                          onChange={(e) =>
                            setAnnualVedGbp(Math.max(0, Number(e.target.value)))
                          }
                          className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                        />
                        <p className="mt-1 text-[11px] text-slate-500">
                          £200/yr standard (£10 Yr 1; +£440/yr ECS if list price
                          &gt;£50k).
                        </p>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          EV Insurance Estimate (£/yr)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="25"
                          value={annualInsuranceGbp}
                          onChange={(e) =>
                            setAnnualInsuranceGbp(
                              Math.max(0, Number(e.target.value))
                            )
                          }
                          className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                        />
                        <p className="mt-1 text-[11px] text-slate-500">
                          Indicative £545/yr median — replace with your quote.
                        </p>
                      </div>
                    </div>

                    {calcMode === "exploring" && (
                      <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-2.5">
                        <label className="text-xs text-slate-400">
                          Petrol comparison VED (£/yr):
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={petrolAnnualVedGbp}
                          onChange={(e) =>
                            setPetrolAnnualVedGbp(
                              Math.max(0, Number(e.target.value))
                            )
                          }
                          className="h-8 w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-sm text-white"
                        />
                        <span className="text-[11px] text-slate-500">
                          (keeps EV vs. petrol fair)
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* CONDITIONAL BLOCK: Renewal Quote (renewal mode) OR Home Charger + Grant (exploring mode) */}
              {calcMode === "renewal" ? (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-5">
                  <div className="mb-1 text-sm font-medium text-amber-300">
                    Your Current / Renewal Tariff Quote
                  </div>
                  <p className="mb-4 text-xs text-slate-400">
                    Paste the figures from your renewal email to compare staying
                    vs. switching.
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        Day (p/kWh)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={renewalDayRate}
                        onChange={(e) =>
                          setRenewalDayRate(Number(e.target.value))
                        }
                        className="h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        Night (p/kWh)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={renewalNightRate}
                        onChange={(e) =>
                          setRenewalNightRate(Number(e.target.value))
                        }
                        className="h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        Standing (p/day)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={renewalStandingCharge}
                        onChange={(e) =>
                          setRenewalStandingCharge(Number(e.target.value))
                        }
                        className="h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-white">
                        Already have a home EV charger?
                      </div>
                      <div className="text-xs text-slate-400">
                        Include a 7kW install in your ownership cost if not
                      </div>
                    </div>
                    <div className="flex rounded-lg border border-slate-700 bg-slate-900 p-1">
                      <button
                        type="button"
                        onClick={() => setHasHomeCharger(true)}
                        className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
                          hasHomeCharger
                            ? "bg-cyan-600 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setHasHomeCharger(false)}
                        className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
                          !hasHomeCharger
                            ? "bg-cyan-600 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </div>

                  {!hasHomeCharger && (
                    <div className="mt-4 space-y-4 border-t border-slate-800 pt-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs uppercase tracking-wide text-slate-500">
                            Charger Model
                          </label>
                          <select
                            value={selectedChargerSlug}
                            onChange={(e) => {
                              setSelectedChargerSlug(e.target.value);
                              setCustomChargerPrice("");
                            }}
                            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                          >
                            {suggestedChargers.map((c) => (
                              <option key={c.slug} value={c.slug}>
                                {c.name} (£{c.typical_installed_gbp})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs uppercase tracking-wide text-slate-500">
                            Install Cost (£)
                          </label>
                          <input
                            type="number"
                            min="0"
                            placeholder={String(
                              selectedCharger?.typical_installed_gbp ?? 999
                            )}
                            value={customChargerPrice}
                            onChange={(e) =>
                              setCustomChargerPrice(e.target.value)
                            }
                            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                          />
                        </div>
                      </div>

                      {/* OZEV £500 Grant Toggle (Renters, Shared Ownership, Flats, Gullies) */}
                      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                        <input
                          type="checkbox"
                          checked={eligibleForGrant}
                          onChange={(e) =>
                            setEligibleForGrant(e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 accent-emerald-500"
                        />
                        <div className="text-xs">
                          <div className="font-medium text-emerald-300">
                            Eligible for UK £500 EV Chargepoint Grant
                          </div>
                          <div className="mt-0.5 text-slate-400">
                            75% off up to £500 for renters, shared ownership,
                            flat owners &amp; on-street cross-pavement gullies
                            (runs to 31 Mar 2027).
                          </div>
                        </div>
                      </label>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>Spread over:</span>
                          {OWNERSHIP_YEARS_OPTIONS.map((yr) => (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => setOwnershipYears(yr)}
                              className={`cursor-pointer rounded px-2 py-1 transition ${
                                ownershipYears === yr
                                  ? "bg-slate-700 text-white"
                                  : "bg-slate-900 text-slate-400 hover:text-white"
                              }`}
                            >
                              {yr} yr{yr > 1 ? "s" : ""}
                            </button>
                          ))}
                        </div>

                        <div className="text-right text-xs">
                          <span className="text-slate-400">Net upfront: </span>
                          <span className="font-semibold text-white">
                            £{netChargerUpfront.toFixed(0)}
                          </span>
                          {grantDiscount > 0 && (
                            <span className="ml-1 text-emerald-400">
                              (-£{grantDiscount.toFixed(0)} grant)
                            </span>
                          )}
                        </div>
                      </div>

                      {chargerPaybackMonths !== null && (
                        <div className="rounded-lg bg-slate-900 px-3 py-2 text-xs text-cyan-300">
                          💡 Your home charger pays for itself in ~
                          <strong>{chargerPaybackMonths} months</strong> vs.
                          public charging at {publicRate}p/kWh.
                        </div>
                      )}

                      {selectedCharger && (
                        <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                          <span>{selectedCharger.best_for}</span>
                          <a
                            href={`/api/go/charger/${selectedCharger.slug}?src=calculator`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-cyan-400 transition hover:text-cyan-300"
                          >
                            View charger →
                          </a>

                          {selectedCharger.affiliate_enabled && (
                            <p className="mt-1.5 text-[11px] text-slate-500">
                              Partner link — GridMiles may earn a commission at
                              no extra cost to you.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* HEADLINE RESULTS ROW */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-green-500/25 bg-green-500/10 p-6">
            <div className="text-sm text-green-300">
              {effectiveHasCharger ? "Annual Cost" : "Annualised EV Cost"}
            </div>
            <div className="mt-2 text-4xl font-bold text-green-400">
              £{annualTotalCost.toFixed(0)}
            </div>
            <div className="mt-1 text-xs text-green-300/80">
  {evCostSublineParts[0]}
  {evCostSublineParts.length > 1 && (
    <span> (incl. {evCostSublineParts.slice(1).join(" + ")})</span>
  )}
</div>
          </div>

          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
            <div className="text-sm text-cyan-300">EV Energy Cost / Mile</div>
            <div className="mt-2 text-4xl font-bold text-cyan-400">
              {(energyCostPerMile * 100).toFixed(1)}p
            </div>
            <div className="mt-1 text-xs text-cyan-300/80">
              vs ~14.3p/mi petrol fuel
            </div>
          </div>

          {calcMode === "renewal" ? (
            <>
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-6">
                <div className="text-sm text-amber-300">Your Renewal Quote</div>
                <div className="mt-2 text-4xl font-bold text-amber-400">
                  £{renewalEnergyCost.toFixed(0)}
                </div>
                <div className="mt-1 text-xs text-amber-300/80">
                  {renewalNightRate}p night / {renewalDayRate}p day
                </div>
              </div>

              <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-6">
                <div className="text-sm text-purple-300">Stay vs. Switch</div>
                <div className="mt-2 text-4xl font-bold text-purple-400">
                  {annualSavingVsRenewal >= 0
                    ? `£${annualSavingVsRenewal.toFixed(0)}`
                    : `-£${Math.abs(annualSavingVsRenewal).toFixed(0)}`}
                </div>
                <div className="mt-1 text-xs text-purple-300/80">
                  {annualSavingVsRenewal >= 0
                    ? "Saved per year by switching"
                    : "Cheaper to stay on renewal"}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-6">
                <div className="text-sm text-orange-300">Petrol Equivalent</div>
                <div className="mt-2 text-4xl font-bold text-orange-400">
                  £{petrolEquivalent.toFixed(0)}
                </div>
                <div className="mt-1 text-xs text-orange-300/80">
                  {petrolSublineParts.join(" + ")}
                </div>
              </div>

              <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-6">
                <div className="text-sm text-purple-300">
                  {annualSavingVsPetrol >= 0
                    ? "Annual Saving"
                    : "Annual Difference"}
                </div>
                <div className="mt-2 text-4xl font-bold text-purple-400">
                  {annualSavingVsPetrol >= 0
                    ? `£${annualSavingVsPetrol.toFixed(0)}`
                    : `-£${Math.abs(annualSavingVsPetrol).toFixed(0)}`}
                </div>
                <div className="mt-1 text-xs text-purple-300/80">
                  {annualSavingVsPetrol >= 0
                    ? `£${(annualSavingVsPetrol / 12).toFixed(0)}/mo saved vs petrol`
                    : "Try shifting more charging off-peak"}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ENERGY MIX BAR */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-slate-400">EV Energy Mix Breakdown</div>
            <div className="text-xs text-slate-500">
              {Math.round(annualKWh).toLocaleString()} kWh total annual EV energy
            </div>
          </div>

          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
            {overnightShare > 0 && (
              <div
                className="bg-cyan-400 transition-all"
                style={{ width: `${overnightShare}%` }}
              />
            )}
            {daytimeShare > 0 && (
              <div
                className="bg-amber-400 transition-all"
                style={{ width: `${daytimeShare}%` }}
              />
            )}
            {publicShare > 0 && (
              <div
                className="bg-purple-400 transition-all"
                style={{ width: `${publicShare}%` }}
              />
            )}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Overnight Home
              </div>
              <div className="mt-1 text-3xl font-bold text-cyan-400">
                {overnightShare.toFixed(0)}%
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Daytime Home
              </div>
              <div className="mt-1 text-3xl font-bold text-amber-400">
                {daytimeShare.toFixed(0)}%
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Public Rapid
              </div>
              <div className="mt-1 text-3xl font-bold text-purple-400">
                {publicShare.toFixed(0)}%
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Annual EV Usage
              </div>
              <div className="mt-1 text-3xl font-bold text-white">
                {Math.round(annualKWh).toLocaleString()}
              </div>
              <div className="text-xs text-slate-500">kWh</div>
            </div>
          </div>
        </div>

        {/* BEST TARIFF RECOMMENDATION */}
        {bestTariff && (
          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <div className="text-sm text-cyan-300">
                  Best UK Tariff For Your Profile
                  {includeHouseUsage ? " (Incl. House & Standing Charge)" : ""}
                </div>
                <div className="mt-2 text-3xl font-bold text-cyan-400">
                  {bestTariff.tariff.name}
                </div>
                <div className="mt-1 text-slate-300">
                  {bestTariff.tariff.unit_rate_offpeak ??
                    bestTariff.tariff.unit_rate_peak}
                  p/kWh off-peak • {bestTariff.tariff.unit_rate_peak}p/kWh
                  daytime • Est. £{bestTariff.estAnnual.toFixed(0)}/yr
                </div>
              </div>

              <div className="flex flex-col items-start gap-2 lg:items-end">
                {selectedTariff === bestTariff.tariff.slug ||
                tariffSaving < 1 ? (
                  <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-300">
                    ✔ Lowest-cost tariff for this profile.
                  </div>
                ) : (
                  <div className="lg:text-right">
                    <div className="text-4xl font-bold text-green-400">
                      Save £{tariffSaving.toFixed(0)}/yr
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTariff(bestTariff.tariff.slug)}
                      className="mt-3 cursor-pointer rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
                    >
                      Switch Calculator to {bestTariff.tariff.name}
                    </button>
                  </div>
                )}

                <a
                  href={`/api/go/${bestTariff.tariff.slug}?src=calculator_best`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-cyan-400 transition hover:text-cyan-300"
                >
                  View tariff →
                </a>
                {bestTariff.tariff.affiliate_enabled && (
                  <p className="text-[11px] text-slate-400">
                    Partner link — rankings remain strictly cost-driven.
                  </p>
                )}
              </div>
            </div>

            {rankedTariffs.length > 1 && (
              <div className="mt-6 border-t border-cyan-500/20 pt-5">
                <div className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Top 3 Tariffs For Your Usage
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {rankedTariffs.slice(0, 3).map((item, idx) => {
                    const isCurrent = selectedTariff === item.tariff.slug;
                    return (
                      <button
                        key={item.tariff.slug}
                        type="button"
                        onClick={() => setSelectedTariff(item.tariff.slug)}
                        className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                          isCurrent
                            ? "border-cyan-400 bg-slate-900/90"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>#{idx + 1}</span>
                          <span>
                            {item.tariff.unit_rate_offpeak ??
                              item.tariff.unit_rate_peak}
                            p / {item.tariff.unit_rate_peak}p
                          </span>
                        </div>
                        <div className="mt-1 font-semibold text-white">
                          {item.tariff.name}
                        </div>
                        <div className="mt-1 text-sm font-bold text-emerald-400">
                          £{item.estAnnual.toFixed(0)}/yr
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
        <CalculatorFaq />
        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function CalculatorClient({
  vehicles,
  efficiencySummaries,
  tariffs,
  homeChargers,
  initialTariffSlug,
  initialVehicleSlug,
}: CalculatorClientProps) {
  return (
    <Suspense fallback={null}>
      <CalculatorInner
        vehicles={vehicles}
        efficiencySummaries={efficiencySummaries}
        tariffs={tariffs}
        homeChargers={homeChargers}
      />
    </Suspense>
  );
}
