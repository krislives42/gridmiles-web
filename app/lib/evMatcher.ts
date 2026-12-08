import { Vehicle } from "@/app/types/vehicle";
import {
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
  UK_TAX_BANDS,
  UK_TAX_CONSTANTS_2026_27,
} from "@/app/lib/ukTaxConstants";
import { calculateFourYearUkTco } from "@/app/lib/tco";

export type BuyingRoute = "new" | "salary-sacrifice" | "used";
export type ChargingAccess = "smart-home" | "standard-home" | "public";
export type DrivingPattern = "commute" | "mixed" | "motorway";
export type SpaceNeed = "compact" | "family" | "large-boot" | "seven-seats";
export type TowingNeed = "none" | "light" | "caravan";

export interface EvMatcherInput {
  buyingRoute: BuyingRoute;
  maxPrice: number;
  chargingAccess: ChargingAccess;
  drivingPattern: DrivingPattern;
  annualMileage: number;
  spaceNeed: SpaceNeed;
  bodyType: string;
  towingNeed: TowingNeed;
  preferAwd: boolean;
  preferHeatPump: boolean;
  preferV2l: boolean;
}

export interface ScoredVehicle {
  vehicle: Vehicle;
  score: number;
  matchPercentage: number;
  effectivePrice: number;
  grantAmount: number;
  annualFuelCost: number | null;
  fourYearMonthlyTco: number | null;
  triggersExpensiveCarSupplement: boolean;
  rapidTopUpMinutes: number | null;
  reasons: string[];
}

export const DEFAULT_MATCHER_INPUT: EvMatcherInput = {
  buyingRoute: "new",
  maxPrice: 45000,
  chargingAccess: "smart-home",
  drivingPattern: "mixed",
  annualMileage: 10500,
  spaceNeed: "family",
  bodyType: "Any",
  towingNeed: "none",
  preferAwd: false,
  preferHeatPump: false,
  preferV2l: false,
};

export const TARIFF_RATES: Record<
  ChargingAccess,
  {
    pencePerKwh: number;
    homeSharePct: number;
    label: string;
    shortLabel: string;
  }
> = {
  "smart-home": {
    pencePerKwh: 6.5,
    homeSharePct: 90,
    label: "Home charger + smart overnight tariff (~6.5p/kWh)",
    shortLabel: "6.5p/kWh smart tariff",
  },
  "standard-home": {
    pencePerKwh: 26.32,
    homeSharePct: 90,
    label: "Home charger on standard tariff (~26.3p/kWh)",
    shortLabel: "26.3p/kWh home rate",
  },
  public: {
    pencePerKwh: 72,
    homeSharePct: 0,
    label: "Public & rapid charging only (~72p/kWh blended)",
    shortLabel: "Public network rates",
  },
};

export const DRIVING_PATTERNS: Record<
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

export function parseMatcherParams(
  raw: Record<string, string | string[] | undefined>
): EvMatcherInput {
  const getStr = (key: string): string | undefined => {
    const v = raw[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const routeRaw = getStr("route");
  const buyingRoute: BuyingRoute =
    routeRaw === "used" ||
    routeRaw === "salary-sacrifice" ||
    routeRaw === "new"
      ? routeRaw
      : DEFAULT_MATCHER_INPUT.buyingRoute;

  const budgetRaw = Number(getStr("budget"));
  const maxPrice =
    Number.isFinite(budgetRaw) && budgetRaw >= 10000 && budgetRaw <= 250000
      ? Math.round(budgetRaw)
      : DEFAULT_MATCHER_INPUT.maxPrice;

  const chargeRaw = getStr("charge");
  const chargingAccess: ChargingAccess =
    chargeRaw === "smart-home" ||
    chargeRaw === "standard-home" ||
    chargeRaw === "public"
      ? chargeRaw
      : DEFAULT_MATCHER_INPUT.chargingAccess;

  const patternRaw = getStr("pattern");
  const drivingPattern: DrivingPattern =
    patternRaw === "commute" ||
    patternRaw === "mixed" ||
    patternRaw === "motorway"
      ? patternRaw
      : DEFAULT_MATCHER_INPUT.drivingPattern;

  const milesRaw = Number(getStr("miles"));
  const annualMileage =
    Number.isFinite(milesRaw) && milesRaw >= 1000 && milesRaw <= 60000
      ? Math.round(milesRaw)
      : DRIVING_PATTERNS[drivingPattern].defaultAnnualMiles;

  const spaceRaw = getStr("space");
  const spaceNeed: SpaceNeed =
    spaceRaw === "compact" ||
    spaceRaw === "family" ||
    spaceRaw === "large-boot" ||
    spaceRaw === "seven-seats"
      ? spaceRaw
      : DEFAULT_MATCHER_INPUT.spaceNeed;

  const bodyRaw = getStr("body");
  const bodyType = bodyRaw && bodyRaw.trim() ? bodyRaw.trim() : "Any";

  const towRaw = getStr("tow");
  const towingNeed: TowingNeed =
    towRaw === "none" || towRaw === "light" || towRaw === "caravan"
      ? towRaw
      : DEFAULT_MATCHER_INPUT.towingNeed;

  return {
    buyingRoute,
    maxPrice,
    chargingAccess,
    drivingPattern,
    annualMileage,
    spaceNeed,
    bodyType,
    towingNeed,
    preferAwd: getStr("awd") === "1",
    preferHeatPump: getStr("hp") === "1",
    preferV2l: getStr("v2l") === "1",
  };
}

export function serializeMatcherParams(input: EvMatcherInput): URLSearchParams {
  const params = new URLSearchParams();
  params.set("route", input.buyingRoute);
  params.set("budget", String(input.maxPrice));
  params.set("charge", input.chargingAccess);
  params.set("pattern", input.drivingPattern);
  params.set("miles", String(input.annualMileage));
  params.set("space", input.spaceNeed);
  if (input.bodyType !== "Any") params.set("body", input.bodyType);
  if (input.towingNeed !== "none") params.set("tow", input.towingNeed);
  if (input.preferAwd) params.set("awd", "1");
  if (input.preferHeatPump) params.set("hp", "1");
  if (input.preferV2l) params.set("v2l", "1");
  return params;
}

export function scoreVehiclesForMatcher(
  vehicles: Vehicle[],
  input: EvMatcherInput
): ScoredVehicle[] {
  const {
    buyingRoute,
    maxPrice,
    chargingAccess,
    drivingPattern,
    annualMileage,
    spaceNeed,
    bodyType,
    towingNeed,
    preferAwd,
    preferHeatPump,
    preferV2l,
  } = input;

  const patternMeta = DRIVING_PATTERNS[drivingPattern];
  const tariff = TARIFF_RATES[chargingAccess];
  const higherRateBand =
    UK_TAX_BANDS["england-ni-wales"].find((b) => b.id === "higher-40") ??
    UK_TAX_BANDS["england-ni-wales"][1];

  const filtered = vehicles.filter((v) => {
    const effectivePrice =
      buyingRoute === "used"
        ? v.estimatedUsedPrice
        : buyingRoute === "salary-sacrifice"
          ? v.price
          : getEffectivePurchasePrice(v.price, v.electricCarGrantBand);

    if (!effectivePrice || effectivePrice > maxPrice) return false;
    if (bodyType !== "Any" && v.bodyType !== bodyType) return false;
    if (spaceNeed === "seven-seats" && (v.seats ?? 5) < 7) return false;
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
        : buyingRoute === "salary-sacrifice"
          ? vehicle.price
          : getEffectivePurchasePrice(
              vehicle.price,
              vehicle.electricCarGrantBand
            )) ?? maxPrice;

    const p11dPrice = vehicle.price ?? effectivePrice;
    const triggersExpensiveCarSupplement =
      p11dPrice > UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementThreshold;

    const range = vehicle.rangeReal ?? vehicle.rangeWltp ?? 0;
    const efficiency = vehicle.efficiency ?? 3.5;
    const dcCharge = vehicle.dcCharge ?? 0;
    const battery = vehicle.batterySize ?? 0;
    const boot = vehicle.bootSpace ?? 0;
    const tow = vehicle.towLimit ?? 0;

    const rapidTopUpMinutes =
      vehicle.charging10to80Mins && vehicle.charging10to80Mins > 0
        ? vehicle.charging10to80Mins
        : battery > 0 && dcCharge > 0
          ? Math.round(((battery * 0.7) / (dcCharge * 0.78)) * 60)
          : null;

    const annualFuelCost =
      efficiency > 0
        ? Math.round(
            ((annualMileage / efficiency) * 1.1 * tariff.pencePerKwh) / 100
          )
        : null;

    // 4-Year UK TCO estimate using your exact tco.ts engine
    let fourYearMonthlyTco: number | null = null;
    if (p11dPrice > 0) {
      const estGrossMonthlySacrifice = Math.round(p11dPrice * 0.0155);
      const tcoResult = calculateFourYearUkTco({
        vehicle,
        p11dPrice,
        taxBand: higherRateBand,
        grossMonthlySacrifice: estGrossMonthlySacrifice,
        employeeCapitalContribution: 0,
        annualMileage,
        homeChargeSharePercent: tariff.homeSharePct,
        homeOffPeakPencePerKwh:
          chargingAccess === "standard-home" ? 26.32 : 6.5,
        publicRapidPencePerKwh: 72,
      });

      const matchingPath = tcoResult.paths.find((p) =>
        buyingRoute === "used"
          ? p.id === "used-ev"
          : buyingRoute === "salary-sacrifice"
            ? p.id === "salary-sacrifice"
            : p.id === "new-private"
      );

      if (matchingPath && matchingPath.available) {
        fourYearMonthlyTco = Math.round(matchingPath.effectiveMonthlyCost);
      }
    }

    // 1. Range & Motorway Comfort (up to ~135 pts)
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

    // 3. Space & Practicality (up to ~115 pts)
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

    // 6. UK Tax / Grant / BiK Fit & Budget Headroom (up to ~75 pts)
    if (buyingRoute === "salary-sacrifice") {
      const monthlyBik40Pct = Math.round((p11dPrice * 0.04 * 0.4) / 12);
      score += 25;
      candidateReasons.push({
        weight: 91,
        text: `4% 2026/27 BiK tax is ~£${monthlyBik40Pct}/mo (40% taxpayer) with insurance, tyres & £440 VED bundled in`,
      });
    } else if (grantAmount > 0) {
      score += 20;
      candidateReasons.push({
        weight: 85,
        text: `Eligible for £${grantAmount.toLocaleString()} GOV.UK Electric Car Grant, cutting effective price to £${effectivePrice.toLocaleString()}`,
      });
    } else if (!triggersExpensiveCarSupplement && p11dPrice >= 42000) {
      score += 15;
      candidateReasons.push({
        weight: 81,
        text: `Under £50k RRP — avoids the £440/yr Expensive Car VED Supplement (£2,200 saved over Years 2–6)`,
      });
    }

    const budgetRatio = effectivePrice / Math.max(maxPrice, 1);
    if (budgetRatio <= 0.85) {
      score += 55;
      const saving = maxPrice - effectivePrice;
      if (saving >= 3000) {
        candidateReasons.push({
          weight: 76,
          text: `Comes in £${saving.toLocaleString()} under your £${maxPrice.toLocaleString()} ceiling`,
        });
      }
    } else {
      score += 35;
    }

    const reasons = candidateReasons
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 4)
      .map((r) => r.text);

    return {
      vehicle,
      score,
      matchPercentage: 0,
      effectivePrice,
      grantAmount,
      annualFuelCost,
      fourYearMonthlyTco,
      triggersExpensiveCarSupplement,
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
}
