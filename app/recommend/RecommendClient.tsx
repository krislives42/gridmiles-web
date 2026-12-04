"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";
import {
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
} from "@/app/lib/ukTaxConstants";
import SiteFooter from "../components/layouts/SiteFooter";

type RecommendClientProps = {
  vehicles: Vehicle[];
};

type BuyingRoute = "new" | "used";
type ChargingAccess = "smart-home" | "standard-home" | "public";
type DrivingPattern = "commute" | "mixed" | "motorway";
type SpaceNeed = "compact" | "family" | "large-boot" | "seven-seats";
type TowingNeed = "none" | "light" | "caravan";

type ScoredVehicle = {
  vehicle: Vehicle;
  score: number;
  matchPercentage: number;
  effectivePrice: number;
  grantAmount: number;
  annualFuelCost: number | null;
  rapidTopUpMinutes: number | null;
  reasons: string[];
};

const TARIFF_RATES: Record<
  ChargingAccess,
  { pencePerKwh: number; label: string; shortLabel: string }
> = {
  "smart-home": {
    pencePerKwh: 6.5,
    label: "Home charger + smart overnight tariff (~6.5p/kWh)",
    shortLabel: "6.5p/kWh smart tariff",
  },
  "standard-home": {
    pencePerKwh: 26.32,
    label: "Home charger on standard tariff (~26.3p/kWh)",
    shortLabel: "26.3p/kWh home rate",
  },
  public: {
    pencePerKwh: 72,
    label: "Public & rapid charging only (~72p/kWh blended)",
    shortLabel: "Public network rates",
  },
};

const DRIVING_PATTERNS: Record<
  DrivingPattern,
  {
    title: string;
    subtitle: string;
    typicalLegMiles: number;
    defaultAnnualMiles: number;
  }
> = {
  commute: {
    title: "Local & Daily Commuting",
    subtitle: "Mostly under 50 miles/day around town & A-roads",
    typicalLegMiles: 80,
    defaultAnnualMiles: 7500,
  },
  mixed: {
    title: "Mixed Weekdays + Weekend Trips",
    subtitle: "Regular 120–180 mile family visits or day trips",
    typicalLegMiles: 160,
    defaultAnnualMiles: 10500,
  },
  motorway: {
    title: "Frequent Long-Distance Motorway",
    subtitle: "Regular 220+ mile runs in all UK weather",
    typicalLegMiles: 230,
    defaultAnnualMiles: 16000,
  },
};

export default function RecommendClient({ vehicles }: RecommendClientProps) {
  const [step, setStep] = useState<number>(0);
  const [showAllQuestions, setShowAllQuestions] = useState<boolean>(false);

  // 1. Budget & Buying Route
  const [buyingRoute, setBuyingRoute] = useState<BuyingRoute>("new");

  const maxAvailablePrice = useMemo(() => {
    const prices = vehicles
      .map((v) =>
        buyingRoute === "used"
          ? (v.estimatedUsedPrice ?? v.price ?? 0)
          : (getEffectivePurchasePrice(v.price, v.electricCarGrantBand) ?? 0)
      )
      .filter((p) => p > 0);

    const highest = prices.length > 0 ? Math.max(...prices) : 100000;
    return Math.max(50000, Math.ceil(highest / 10000) * 10000);
  }, [vehicles, buyingRoute]);

  const [maxPrice, setMaxPrice] = useState<number>(45000);
  const clampedMaxPrice = Math.min(maxPrice, maxAvailablePrice);

  // 2. Charging Setup
  const [chargingAccess, setChargingAccess] =
    useState<ChargingAccess>("smart-home");

  // 3. Driving Pattern & Mileage
  const [drivingPattern, setDrivingPattern] =
    useState<DrivingPattern>("mixed");
  const [annualMileage, setAnnualMileage] = useState<number>(10500);

  // 4. Practicality & Body Style
  const [spaceNeed, setSpaceNeed] = useState<SpaceNeed>("family");
  const [bodyType, setBodyType] = useState<string>("Any");

  // 5. Towing & Preferences
  const [towingNeed, setTowingNeed] = useState<TowingNeed>("none");
  const [preferAwd, setPreferAwd] = useState<boolean>(false);
  const [preferHeatPump, setPreferHeatPump] = useState<boolean>(false);
  const [preferV2l, setPreferV2l] = useState<boolean>(false);

  const bodyTypes = useMemo(
    () => [
      "Any",
      ...new Set(
        vehicles
          .map((v) => v.bodyType)
          .filter((b): b is NonNullable<Vehicle["bodyType"]> => Boolean(b))
      ),
    ],
    [vehicles]
  );

  const handleBuyingRouteChange = (route: BuyingRoute) => {
    setBuyingRoute(route);
    if (route === "used" && maxPrice > 45000) {
      setMaxPrice(26000);
    } else if (route === "new" && maxPrice < 30000) {
      setMaxPrice(45000);
    }
  };

  const handlePatternChange = (pattern: DrivingPattern) => {
    setDrivingPattern(pattern);
    setAnnualMileage(DRIVING_PATTERNS[pattern].defaultAnnualMiles);
  };

  const recommendations = useMemo<ScoredVehicle[]>(() => {
    const patternMeta = DRIVING_PATTERNS[drivingPattern];
    const tariff = TARIFF_RATES[chargingAccess];

    const filtered = vehicles.filter((v) => {
      // Price check based on New (after UK Electric Car Grant) vs Used
      const effectivePrice =
        buyingRoute === "used"
          ? v.estimatedUsedPrice
          : getEffectivePurchasePrice(v.price, v.electricCarGrantBand);
      if (!effectivePrice || effectivePrice > clampedMaxPrice) return false;

      // Body type filter
      if (bodyType !== "Any" && v.bodyType !== bodyType) return false;

      // 7-seat hard requirement
      if (spaceNeed === "seven-seats" && (v.seats ?? 5) < 7) return false;

      // Towing hard requirements
      if (towingNeed === "light" && (v.towLimit ?? 0) < 500) return false;
      if (towingNeed === "caravan" && (v.towLimit ?? 0) < 1200) return false;

      return true;
    });

    const scored: ScoredVehicle[] = filtered.map((vehicle) => {
      let score = 0;
      const candidateReasons: { weight: number; text: string }[] = [];

      const grantAmount =
        buyingRoute === "new"
          ? getElectricCarGrantAmount(vehicle.electricCarGrantBand)
          : 0;

      const effectivePrice =
        (buyingRoute === "used"
          ? vehicle.estimatedUsedPrice
          : getEffectivePurchasePrice(vehicle.price, vehicle.electricCarGrantBand)) ??
        clampedMaxPrice;

      const range = vehicle.rangeReal ?? vehicle.rangeWltp ?? 0;
      const efficiency = vehicle.efficiency ?? 3.5;
      const dcCharge = vehicle.dcCharge ?? 0;
      const battery = vehicle.batterySize ?? 0;
      const boot = vehicle.bootSpace ?? 0;
      const tow = vehicle.towLimit ?? 0;

      // Use real 10-80% charging duration when available, otherwise estimate
      const rapidTopUpMinutes =
        vehicle.charging10to80Mins && vehicle.charging10to80Mins > 0
          ? vehicle.charging10to80Mins
          : battery > 0 && dcCharge > 0
            ? Math.round(((battery * 0.7) / (dcCharge * 0.78)) * 60)
            : null;

      // Estimate annual electricity cost (including ~10% charging loss)
      const annualFuelCost =
        efficiency > 0
          ? Math.round(
              ((annualMileage / efficiency) * 1.1 * tariff.pencePerKwh) / 100
            )
          : null;

      // 1. Range & Motorway Comfort (up to ~140 pts)
      const requiredRange = patternMeta.typicalLegMiles;
      if (range >= requiredRange * 1.25) {
        score += 135;
        candidateReasons.push({
          weight: 95,
          text: `${range} mi real-world range comfortably clears your ${requiredRange}-mile trips even in winter`,
        });
      } else if (range >= requiredRange) {
        score += 100;
        candidateReasons.push({
          weight: 80,
          text: `${range} mi real-world range covers your typical ${requiredRange}-mile journeys without mid-trip stops`,
        });
      } else {
        score += Math.max(20, (range / Math.max(requiredRange, 1)) * 85);
      }

      // 2. Charging Speed & Tariff Fit (up to ~125 pts)
      if (chargingAccess === "public") {
        // Public-only drivers rely heavily on rapid 10-80% times and big range
        if (
          (rapidTopUpMinutes !== null && rapidTopUpMinutes <= 22) ||
          dcCharge >= 175
        ) {
          score += 125;
          candidateReasons.push({
            weight: 98,
            text: `Ultra-rapid ${dcCharge} kW charging${
              rapidTopUpMinutes ? ` (${rapidTopUpMinutes} mins 10–80%)` : ""
            } ideal without a home charger`,
          });
        } else if (
          (rapidTopUpMinutes !== null && rapidTopUpMinutes <= 30) ||
          dcCharge >= 120
        ) {
          score += 85;
          candidateReasons.push({
            weight: 78,
            text: `Solid ${dcCharge} kW rapid charging${
              rapidTopUpMinutes ? ` (${rapidTopUpMinutes} mins 10–80%)` : ""
            } keeps public top-ups brief`,
          });
        } else {
          score += 35;
        }
      } else {
        // Home chargers benefit most from efficiency + decent DC for holidays
        score += Math.min(95, efficiency * 22);
        if (
          (rapidTopUpMinutes !== null && rapidTopUpMinutes <= 25) ||
          dcCharge >= 130
        ) {
          score += 25;
        }

        if (efficiency >= 4.0 && annualFuelCost !== null) {
          candidateReasons.push({
            weight: 90,
            text: `High ${efficiency} mi/kWh efficiency keeps ${annualMileage.toLocaleString()} miles around £${annualFuelCost}/yr on your ${tariff.shortLabel}`,
          });
        } else if (annualFuelCost !== null) {
          candidateReasons.push({
            weight: 70,
            text: `Estimated £${annualFuelCost}/yr in electricity for ${annualMileage.toLocaleString()} miles (${tariff.shortLabel})`,
          });
        }
      }

      // 3. Space & Practicality (up to ~110 pts)
      if (spaceNeed === "compact") {
        const isCompact =
          vehicle.bodyType === "Hatchback" ||
          (vehicle.vehicleLength !== null && vehicle.vehicleLength < 4450);
        if (isCompact) {
          score += 105;
          candidateReasons.push({
            weight: 88,
            text: `Easy-to-park ${vehicle.bodyType?.toLowerCase() ?? "compact"} footprint suited to UK streets and tight bays`,
          });
        } else {
          score += 50;
        }
      } else if (spaceNeed === "family") {
        if (boot >= 440) {
          score += 105;
          candidateReasons.push({
            weight: 89,
            text: `Family-ready ${boot}L boot easily swallows pushchairs, school bags and weekly shops`,
          });
        } else if (boot >= 360) {
          score += 75;
        } else {
          score += 40;
        }
      } else if (spaceNeed === "large-boot") {
        if (boot >= 540) {
          score += 115;
          candidateReasons.push({
            weight: 94,
            text: `Cavernous ${boot}L luggage capacity built for dogs, camping gear or bulky loads`,
          });
        } else if (boot >= 470) {
          score += 80;
        } else {
          score += 30;
        }
      } else if (spaceNeed === "seven-seats") {
        score += 115;
        candidateReasons.push({
          weight: 96,
          text: `Full 7-seat cabin with ${boot > 0 ? `${boot}L` : "flexible"} boot space for larger families`,
        });
      }

      // 4. Towing Capability (up to ~125 pts)
      if (towingNeed === "caravan") {
        if (tow >= 2000) {
          score += 125;
          candidateReasons.push({
            weight: 99,
            text: `Workhorse ${tow.toLocaleString()} kg braked towing limit handles large or twin-axle caravans with ease`,
          });
        } else if (tow >= 1800) {
          score += 110;
          candidateReasons.push({
            weight: 96,
            text: `Serious ${tow.toLocaleString()} kg braked towing capacity gives generous headroom for touring caravans`,
          });
        } else if (tow >= 1600) {
          score += 95;
          candidateReasons.push({
            weight: 92,
            text: `Strong ${tow.toLocaleString()} kg braked towing rating comfortably suits most family caravans`,
          });
        } else if (tow >= 1500) {
          score += 80;
          candidateReasons.push({
            weight: 88,
            text: `Decent ${tow.toLocaleString()} kg braked towing limit handles mid-weight caravans and trailers`,
          });
        } else {
          score += 65;
          candidateReasons.push({
            weight: 84,
            text: `Rated to tow up to ${tow.toLocaleString()} kg braked for lightweight caravans and trailers`,
          });
        }
      } else if (towingNeed === "light") {
        score += 75;
        candidateReasons.push({
          weight: 82,
          text: `Approved for ${tow.toLocaleString()} kg towing — ideal for tip runs, small trailers or towbar bike racks`,
        });
      }

      // 5. AWD, Heat Pump & V2L Preferences
      if (preferAwd) {
        if (vehicle.driveType === "AWD") {
          score += 55;
          candidateReasons.push({
            weight: 84,
            text: "Dual-motor AWD traction for wet winter B-roads, steep lanes or towing stability",
          });
        } else {
          score += 10;
        }
      }

      if (preferHeatPump) {
        if (vehicle.heatPumpStandard) {
          score += 45;
          candidateReasons.push({
            weight: 86,
            text: "Includes a standard heat pump to preserve winter range in cold UK weather",
          });
        }
      } else if (vehicle.heatPumpStandard && drivingPattern === "motorway") {
        score += 15;
      }

      if (preferV2l) {
        if (vehicle.v2lCapable) {
          score += 45;
          candidateReasons.push({
            weight: 87,
            text: "Vehicle-to-Load (V2L) 3-pin power output for off-grid caravanning, camping or tools",
          });
        }
      }

      // 6. UK Electric Car Grant & Budget Headroom (up to ~65 pts)
      if (grantAmount > 0) {
        score += 20;
        candidateReasons.push({
          weight: 85,
          text: `Eligible for £${grantAmount.toLocaleString()} GOV.UK Electric Car Grant, cutting effective price to £${effectivePrice.toLocaleString()}`,
        });
      }

      const budgetRatio = effectivePrice / Math.max(clampedMaxPrice, 1);
      if (budgetRatio <= 0.85) {
        score += 55;
        const saving = clampedMaxPrice - effectivePrice;
        if (saving >= 3000) {
          candidateReasons.push({
            weight: 76,
            text: `Comes in £${saving.toLocaleString()} under your £${clampedMaxPrice.toLocaleString()} ceiling`,
          });
        }
      } else {
        score += 35;
      }

      // Pick top 3-4 highest-weighted reasons
      const reasons = candidateReasons
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 4)
        .map((r) => r.text);

      return {
        vehicle,
        score,
        matchPercentage: 0, // populated after sorting against top score
        effectivePrice,
        grantAmount,
        annualFuelCost,
        rapidTopUpMinutes,
        reasons,
      };
    });

    const sorted = scored.sort((a, b) => b.score - a.score);
    const maxPossibleBaseline =
      475 +
      (towingNeed !== "none" ? 95 : 0) +
      (preferAwd ? 55 : 0) +
      (preferHeatPump ? 45 : 0) +
      (preferV2l ? 45 : 0);

    return sorted.slice(0, 4).map((item, idx) => {
      const rawPct = Math.round((item.score / maxPossibleBaseline) * 100);
      const matchPercentage = Math.min(
        idx === 0 ? 98 : 95,
        Math.max(72, rawPct)
      );
      return {
        ...item,
        matchPercentage,
      };
    });
  }, [
    vehicles,
    buyingRoute,
    clampedMaxPrice,
    chargingAccess,
    drivingPattern,
    annualMileage,
    spaceNeed,
    bodyType,
    towingNeed,
    preferAwd,
    preferHeatPump,
    preferV2l,
  ]);

  const winner = recommendations[0];
  const runnersUp = recommendations.slice(1);

  const compareHref = winner
    ? runnersUp[0]
      ? `/compare?vehicle=${winner.vehicle.slug}&vs=${runnersUp[0].vehicle.slug}`
      : `/compare?vehicle=${winner.vehicle.slug}`
    : "/compare";

  const steps = [
    { id: 0, label: "1. Budget" },
    { id: 1, label: "2. Charging" },
    { id: 2, label: "3. Journeys" },
    { id: 3, label: "4. Space" },
    { id: 4, label: "5. Towing & Extras" },
  ];

  return (
    <SiteLayout>
      <div className="space-y-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              UK Real-World EV Advisor
            </span>
            <h1 className="mt-3 text-4xl font-bold md:text-5xl">
              Find the Right EV for Your Life
            </h1>
            <p className="mt-3 max-w-2xl text-slate-400">
              Answer five quick questions about your budget, home charging,
              typical UK journeys and boot or towing needs. We’ll match you
              against {vehicles.length} electric cars on sale in the UK.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllQuestions((prev) => !prev)}
            className="self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-white md:self-end"
          >
            {showAllQuestions
              ? "Switch to Guided Step-by-Step"
              : "Show All 5 Questions at Once"}
          </button>
        </div>

        {/* Interactive Advisor Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl md:p-8">
          {/* Stepper Bar (shown in guided mode) */}
          {!showAllQuestions && (
            <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-slate-800 pb-5">
              {steps.map((s) => {
                const active = step === s.id;
                const completed = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-cyan-500 text-slate-950"
                        : completed
                          ? "bg-slate-800 text-cyan-300 hover:bg-slate-700"
                          : "bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-8">
            {/* STEP 1: BUDGET & BUYING ROUTE */}
            {(showAllQuestions || step === 0) && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Are you shopping New / Lease or Approved Used?
                  </h2>
                  <p className="text-sm text-slate-400">
                    Used UK EVs offer massive value between £15k–£28k, while new
                    cars unlock GOV.UK Electric Car Grants, salary sacrifice and
                    full manufacturer warranties.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleBuyingRouteChange("new")}
                    className={`rounded-xl border p-4 text-left transition ${
                      buyingRoute === "new"
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="font-semibold text-white">
                      Brand New / Lease / Salary Sacrifice
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      Filter by effective UK price (incl. GOV.UK grant where
                      eligible) up to £{maxAvailablePrice.toLocaleString()}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleBuyingRouteChange("used")}
                    className={`rounded-xl border p-4 text-left transition ${
                      buyingRoute === "used"
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="font-semibold text-white">
                      Approved Used / Nearly New
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      Filter by estimated UK used market prices
                    </div>
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="budget-slider"
                      className="text-sm font-medium text-slate-300"
                    >
                      Maximum {buyingRoute === "used" ? "Used" : "New"} Budget
                    </label>
                    <span className="text-lg font-bold text-cyan-400">
                      Up to £{clampedMaxPrice.toLocaleString()}
                    </span>
                  </div>

                  <input
                    id="budget-slider"
                    type="range"
                    min={12000}
                    max={maxAvailablePrice}
                    step={1000}
                    value={clampedMaxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />

                  <div className="mt-2 flex flex-wrap gap-2">
                    {(buyingRoute === "used"
                      ? [18000, 24000, 30000, 40000]
                      : [30000, 40000, 55000, maxAvailablePrice]
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMaxPrice(preset)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          clampedMaxPrice === preset
                            ? "bg-cyan-500 text-slate-950"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        £{preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* STEP 2: CHARGING SETUP */}
            {(showAllQuestions || step === 1) && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Where will you do most of your charging?
                  </h2>
                  <p className="text-sm text-slate-400">
                    This is the single biggest factor in UK EV running costs
                    and how much rapid-charging speed you really need.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {(
                    [
                      {
                        id: "smart-home",
                        title: "Home + Smart EV Tariff",
                        rate: "~6.5p / kWh overnight",
                        desc: "Off-street driveway/garage with Octopus Go, E.ON Next Drive or EDF. Prioritises efficiency & everyday value.",
                      },
                      {
                        id: "standard-home",
                        title: "Home (Standard Tariff / 3-Pin)",
                        rate: "~26.3p / kWh",
                        desc: "Charging at home without a dedicated off-peak EV tariff. High miles/kWh saves hundreds a year.",
                      },
                      {
                        id: "public",
                        title: "No Driveway (Public Charging)",
                        rate: "~54p–79p / kWh",
                        desc: "Street parking or flat. We’ll heavily prioritise fast 10–80% DC rapid speeds and bigger batteries.",
                      },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setChargingAccess(option.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        chargingAccess === option.id
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                      }`}
                    >
                      <div className="font-semibold text-white">
                        {option.title}
                      </div>
                      <div className="mt-1 text-xs font-medium text-cyan-400">
                        {option.rate}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {option.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* STEP 3: DRIVING PATTERNS */}
            {(showAllQuestions || step === 2) && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    What do your typical UK journeys look like?
                  </h2>
                  <p className="text-sm text-slate-400">
                    We size range recommendations with winter UK motorway
                    headroom built in, rather than optimistic summer lab
                    figures.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {(Object.keys(DRIVING_PATTERNS) as DrivingPattern[]).map(
                    (key) => {
                      const item = DRIVING_PATTERNS[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handlePatternChange(key)}
                          className={`rounded-xl border p-4 text-left transition ${
                            drivingPattern === key
                              ? "border-cyan-500 bg-cyan-500/10"
                              : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                          }`}
                        >
                          <div className="font-semibold text-white">
                            {item.title}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                            {item.subtitle}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <label
                      htmlFor="annual-mileage"
                      className="text-sm font-medium text-slate-300"
                    >
                      Estimated Annual Mileage
                    </label>
                    <p className="text-xs text-slate-400">
                      UK average is ~7,400 miles/yr — used to calculate your
                      annual electricity spend.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="annual-mileage"
                      type="number"
                      min={2000}
                      max={50000}
                      step={500}
                      value={annualMileage}
                      onChange={(e) =>
                        setAnnualMileage(Math.max(1000, Number(e.target.value)))
                      }
                      className="w-32 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-right font-semibold text-white"
                    />
                    <span className="text-sm text-slate-400">miles/yr</span>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 4: SPACE & BODY STYLE */}
            {(showAllQuestions || step === 3) && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    How much cabin & boot space do you need?
                  </h2>
                  <p className="text-sm text-slate-400">
                    Choose your practical size requirement, plus an optional
                    body style preference.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      {
                        id: "compact",
                        title: "Compact & Nimble",
                        desc: "Easy city parking & narrow country lanes",
                      },
                      {
                        id: "family",
                        title: "Everyday Family (440L+)",
                        desc: "Room for buggies, kids & weekly shops",
                      },
                      {
                        id: "large-boot",
                        title: "Big Boot / Dog Carrier",
                        desc: "540L+ estate or large SUV load bay",
                      },
                      {
                        id: "seven-seats",
                        title: "7 Seats Required",
                        desc: "Three rows for larger families",
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSpaceNeed(item.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        spaceNeed === item.id
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                      }`}
                    >
                      <div className="font-semibold text-white">
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400">
                    Preferred Body Style (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {bodyTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setBodyType(type)}
                        className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                          bodyType === type
                            ? "bg-cyan-500 text-slate-950"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* STEP 5: TOWING & EXTRAS */}
            {(showAllQuestions || step === 4) && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Towing limits &amp; must-have EV features
                  </h2>
                  <p className="text-sm text-slate-400">
                    Many EVs aren’t homologated to tow at all. Selecting a
                    towing option filters out unrated models automatically.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {(
                    [
                      {
                        id: "none",
                        title: "No Towing Needed",
                        desc: "Keep all EVs in the running",
                      },
                      {
                        id: "light",
                        title: "Light Trailer / Bike Rack",
                        desc: "Minimum 500 kg tow rating for tip runs or e-bikes",
                      },
                      {
                        id: "caravan",
                        title: "Caravan / Horsebox",
                        desc: "Minimum 1,200 kg+ braked towing capacity",
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTowingNeed(item.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        towingNeed === item.id
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                      }`}
                    >
                      <div className="font-semibold text-white">
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                    <div>
                      <div className="font-medium text-white">
                        Prefer All-Wheel Drive (AWD)
                      </div>
                      <div className="text-xs text-slate-400">
                        Dual-motor grip for winter lanes &amp; towing stability
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferAwd}
                      onChange={(e) => setPreferAwd(e.target.checked)}
                      className="h-5 w-5 shrink-0 accent-cyan-400"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                    <div>
                      <div className="font-medium text-white">
                        🌡️ Standard Heat Pump
                      </div>
                      <div className="text-xs text-slate-400">
                        Prioritise models with a factory heat pump for UK
                        winters
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferHeatPump}
                      onChange={(e) => setPreferHeatPump(e.target.checked)}
                      className="h-5 w-5 shrink-0 accent-cyan-400"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                    <div>
                      <div className="font-medium text-white">
                        ⚡ Vehicle-to-Load (V2L)
                      </div>
                      <div className="text-xs text-slate-400">
                        3-pin external power for caravanning, camping &amp;
                        tools
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferV2l}
                      onChange={(e) => setPreferV2l(e.target.checked)}
                      className="h-5 w-5 shrink-0 accent-cyan-400"
                    />
                  </label>
                </div>
              </section>
            )}
          </div>

          {/* Step Navigation Footer */}
          {!showAllQuestions && (
            <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Back
              </button>

              <span className="text-xs text-slate-400">
                Step {step + 1} of {steps.length} — results update live below
              </span>

              {step < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStep((s) => Math.min(steps.length - 1, s + 1))
                  }
                  className="rounded-xl bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Next Step →
                </button>
              ) : (
                <a
                  href="#results"
                  className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Jump to Top Matches ↓
                </a>
              )}
            </div>
          )}
        </div>

        {/* RESULTS SECTION */}
        <div id="results" className="scroll-mt-8 space-y-8">
          {winner ? (
            <>
              {/* #1 Winner Card */}
              <div className="rounded-2xl border border-emerald-500/60 bg-gradient-to-br from-emerald-500/10 via-slate-900 to-slate-900 p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-semibold text-emerald-300">
                      🏆 #1 Best Match
                    </span>
                    <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-sm font-bold text-cyan-300">
                      {winner.matchPercentage}% Fit
                    </span>
                    {winner.vehicle.v2lCapable && (
                      <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-xs font-medium text-cyan-300">
                        ⚡ V2L
                      </span>
                    )}
                    {winner.vehicle.heatPumpStandard && (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300">
                        🌡️ Heat Pump
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      {buyingRoute === "used"
                        ? "Est. Used Price"
                        : winner.grantAmount > 0
                          ? `Incl. £${winner.grantAmount.toLocaleString()} UK Grant`
                          : "UK RRP"}
                    </span>
                    <div className="text-2xl font-bold text-white">
                      £{winner.effectivePrice.toLocaleString()}
                    </div>
                  </div>
                </div>

                <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">
                  {winner.vehicle.make} {winner.vehicle.model}{" "}
                  <span className="font-normal text-slate-300">
                    {winner.vehicle.variant}
                  </span>
                </h2>

                <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
                  <Link
                    href={`/vehicles/${winner.vehicle.slug}?source=recommend`}
                    className="rounded-xl bg-cyan-500 px-4 py-2 text-slate-950 transition hover:bg-cyan-400"
                  >
                    View Full Profile →
                  </Link>
                  <Link
                    href={`/calculator?vehicle=${winner.vehicle.slug}`}
                    className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-emerald-300 transition hover:border-emerald-500/50"
                  >
                    Model Running Costs →
                  </Link>
                  {runnersUp[0] && (
                    <Link
                      href={compareHref}
                      className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-slate-200 transition hover:border-slate-500"
                    >
                      Compare vs {runnersUp[0].vehicle.model} →
                    </Link>
                  )}
                </div>

                {/* Key Real-World Metrics */}
                <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="text-xs text-slate-400">
                      Real-World Range
                    </div>
                    <div className="mt-1 text-xl font-bold text-white">
                      {winner.vehicle.rangeReal ??
                        winner.vehicle.rangeWltp ??
                        "N/A"}{" "}
                      mi
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="text-xs text-slate-400">Rapid Charge</div>
                    <div className="mt-1 text-xl font-bold text-white">
                      {winner.vehicle.dcCharge
                        ? `${winner.vehicle.dcCharge} kW`
                        : "N/A"}
                    </div>
                    {winner.rapidTopUpMinutes && (
                      <div className="text-xs text-slate-400">
                        {winner.vehicle.charging10to80Mins
                          ? `${winner.rapidTopUpMinutes}m (10–80%)`
                          : `~${winner.rapidTopUpMinutes}m (10–80%)`}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="text-xs text-slate-400">Est. Fuel/Yr</div>
                    <div className="mt-1 text-xl font-bold text-emerald-400">
                      {winner.annualFuelCost !== null
                        ? `£${winner.annualFuelCost}`
                        : "N/A"}
                    </div>
                    <div className="text-xs text-slate-400">
                      {annualMileage.toLocaleString()} mi/yr
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="text-xs text-slate-400">Boot Space</div>
                    <div className="mt-1 text-xl font-bold text-white">
                      {winner.vehicle.bootSpace
                        ? `${winner.vehicle.bootSpace} L`
                        : "N/A"}
                    </div>
                  </div>

                  <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 md:col-span-1">
                    <div className="text-xs text-slate-400">Towing Limit</div>
                    <div className="mt-1 text-xl font-bold text-white">
                      {winner.vehicle.towLimit
                        ? `${winner.vehicle.towLimit.toLocaleString()} kg`
                        : "Not rated"}
                    </div>
                  </div>
                </div>

                {/* Tailored Explanations */}
                <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-5">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
                    Why This Fits Your Answers
                  </h3>
                  <ul className="mt-3 grid gap-2.5 md:grid-cols-2">
                    {winner.reasons.map((reason) => (
                      <li
                        key={reason}
                        className="flex items-start gap-2.5 text-sm text-slate-200"
                      >
                        <span className="mt-0.5 text-emerald-400">✓</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Runners-Up */}
              {runnersUp.length > 0 && (
                <div>
                  <h2 className="mb-4 text-2xl font-bold text-white">
                    Strong Alternatives to Shortlist
                  </h2>

                  <div className="grid gap-5 md:grid-cols-3">
                    {runnersUp.map((item) => (
                      <div
                        key={item.vehicle.slug}
                        className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-slate-700"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                              {item.matchPercentage}% Fit
                            </span>
                            <div className="text-right">
                              <span className="text-sm font-bold text-white">
                                £{item.effectivePrice.toLocaleString()}
                              </span>
                              {item.grantAmount > 0 && (
                                <span className="block text-[10px] font-medium text-emerald-400">
                                  Incl. £{item.grantAmount.toLocaleString()} grant
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="mt-3 text-xl font-bold text-white">
                            {item.vehicle.make} {item.vehicle.model}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {item.vehicle.variant}
                          </p>

                          {(item.vehicle.v2lCapable ||
                            item.vehicle.heatPumpStandard) && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {item.vehicle.v2lCapable && (
                                <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                                  ⚡ V2L
                                </span>
                              )}
                              {item.vehicle.heatPumpStandard && (
                                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                                  🌡️ Heat Pump
                                </span>
                              )}
                            </div>
                          )}

                          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-950/70 p-3 text-xs">
                            <div>
                              <span className="text-slate-400">Range: </span>
                              <span className="font-semibold text-white">
                                {item.vehicle.rangeReal ??
                                  item.vehicle.rangeWltp ??
                                  0}{" "}
                                mi
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">Rapid DC: </span>
                              <span className="font-semibold text-white">
                                {item.vehicle.dcCharge ?? "N/A"} kW
                                {item.vehicle.charging10to80Mins
                                  ? ` (${item.vehicle.charging10to80Mins}m)`
                                  : ""}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">Boot: </span>
                              <span className="font-semibold text-white">
                                {item.vehicle.bootSpace ?? "N/A"} L
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">Fuel/yr: </span>
                              <span className="font-semibold text-emerald-400">
                                {item.annualFuelCost !== null
                                  ? `£${item.annualFuelCost}`
                                  : "N/A"}
                              </span>
                            </div>
                          </div>

                          {item.reasons[0] && (
                            <p className="mt-3 text-xs leading-relaxed text-slate-300">
                              ✓ {item.reasons[0]}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4 text-xs font-medium">
                          <Link
                            href={`/vehicles/${item.vehicle.slug}?source=recommend`}
                            className="text-cyan-400 hover:text-cyan-300"
                          >
                            View Specs →
                          </Link>
                          <Link
                            href={`/compare?vehicle=${winner.vehicle.slug}&vs=${item.vehicle.slug}`}
                            className="text-slate-400 hover:text-white"
                          >
                            Compare vs #{1} →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-amber-500/50 bg-amber-500/10 p-8 text-center">
              <h2 className="text-2xl font-bold text-white">
                No Exact Matches Under Those Constraints
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
                Try raising your budget ceiling, switching between New and
                Approved Used, or relaxing the body style / towing weight filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMaxPrice(maxAvailablePrice);
                  setBodyType("Any");
                  setSpaceNeed("family");
                  setTowingNeed("none");
                  setPreferAwd(false);
                  setPreferHeatPump(false);
                  setPreferV2l(false);
                }}
                className="mt-5 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Bottom Comparison CTA */}
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-8 text-center">
          <h2 className="text-2xl font-bold text-white">
            Want to Put Your Top Picks Head-to-Head?
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300">
            Compare winter range, charging curves, boot dimensions and total
            cost of ownership side by side.
          </p>
          <Link
            href={compareHref}
            className="mt-5 inline-block rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            {winner && runnersUp[0]
              ? `Compare ${winner.vehicle.model} vs ${runnersUp[0].vehicle.model}`
              : "Open EV Comparison Tool"}
          </Link>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
