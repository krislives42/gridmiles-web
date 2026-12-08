import { Vehicle } from "@/app/types/vehicle";
import { VehicleEfficiencySummary } from "@/app/lib/efficiency";

export type TowingExperienceLevel = "novice-85" | "experienced-100";

export type MatchVerdict =
  | "not-rated"
  | "illegal-over-limit"
  | "over-100-kerbweight"
  | "experienced-only-85-to-100"
  | "ideal-match";

export interface OutfitMatchInput {
  vehicle: Vehicle;
  caravanMtplmKg: number;
  customKerbWeightKg?: number | null;
  experienceLevel: TowingExperienceLevel;
  efficiencySummary?: VehicleEfficiencySummary;
}

export interface OutfitMatchResult {
  verdict: MatchVerdict;
  verdictTitle: string;
  verdictSummary: string;
  isLegalTowLimit: boolean;
  platedTowLimitKg: number;
  towLimitMarginKg: number;
  kerbWeightKg: number;
  isEstimatedKerbWeight: boolean;
  kerbWeightRatioPercent: number;
  recommendedMaxMtplm85Kg: number;
  estimatedCombinedTrainKg: number;
  exceedsStandardCatB3500Kg: boolean;
  towingEfficiencyMiPerKwh: number;
  isCommunityTowingData: boolean;
  caravanSampleCount: number;
  estimatedTowingRangeMiles: number;
  soloRangeMiles: number;
  rangeDropPercent: number;
  charge10to80Mins: number | null;
  milesAddedPer10to80Stop: number;
  v2lCapable: boolean;
  heatPumpStandard: boolean;
  driveType: Vehicle["driveType"];
  torqueNm: number | null;
  checklistNotes: string[];
}

/**
 * Estimates realistic UK EV kerbweight (kg) when V5C kerbweight is not stored,
 * factoring in battery pack mass, body style, and AWD dual-motor hardware.
 */
export function estimateEvKerbWeightKg(vehicle: Vehicle): number {
  const battery = vehicle.batterySize ?? 65;

  let bodyBase = 1480;
  switch (vehicle.bodyType) {
    case "Hatchback":
      bodyBase = 1360;
      break;
    case "Saloon":
    case "Coupe":
      bodyBase = 1520;
      break;
    case "Estate":
      bodyBase = 1560;
      break;
    case "SUV":
      bodyBase = 1640;
      break;
    case "MPV":
      bodyBase = 1740;
      break;
    case "Pickup":
      bodyBase = 1980;
      break;
    default:
      bodyBase = 1540;
  }

  // ~5.6 kg per kWh of pack/structure + ~110 kg for AWD front motor/inverter
  const batteryMass = battery * 5.6;
  const awdMass = vehicle.driveType === "AWD" ? 110 : 0;

  return Math.round((bodyBase + batteryMass + awdMass) / 5) * 5;
}

/**
 * Evaluates a UK EV + Caravan pairing across legal plated limits,
 * 85% / 100% kerbweight stability guidelines, UK licence MAM rules,
 * and real-world motorway towing range.
 */
export function evaluateCaravanOutfit(
  input: OutfitMatchInput
): OutfitMatchResult {
  const {
    vehicle,
    caravanMtplmKg,
    customKerbWeightKg,
    experienceLevel,
    efficiencySummary,
  } = input;

  const estimatedKerb = estimateEvKerbWeightKg(vehicle);
  const kerbWeightKg =
    customKerbWeightKg && customKerbWeightKg >= 900
      ? Math.round(customKerbWeightKg)
      : estimatedKerb;
  const isEstimatedKerbWeight = !(
    customKerbWeightKg && customKerbWeightKg >= 900
  );

  const platedTowLimitKg = vehicle.towLimit ?? 0;
  const isLegalTowLimit =
    platedTowLimitKg > 0 && caravanMtplmKg <= platedTowLimitKg;
  const towLimitMarginKg = platedTowLimitKg - caravanMtplmKg;

  const kerbWeightRatioPercent =
    kerbWeightKg > 0
      ? Number(((caravanMtplmKg / kerbWeightKg) * 100).toFixed(1))
      : 0;

  const recommendedMaxMtplm85Kg = Math.round(kerbWeightKg * 0.85);

  // Typical EV payload allowance ~480 kg on top of kerbweight to approximate GVW
  const approxVehicleGvwKg = kerbWeightKg + 480;
  const estimatedCombinedTrainKg = approxVehicleGvwKg + caravanMtplmKg;
  const exceedsStandardCatB3500Kg = estimatedCombinedTrainKg > 3500;

  // Real-world solo & caravan towing range
  const batteryKwh = vehicle.batterySize ?? 65;
  const soloEff =
    efficiencySummary &&
    efficiencySummary.validSubmissions > 0 &&
    efficiencySummary.soloAverage
      ? efficiencySummary.soloAverage
      : (vehicle.efficiency ?? 3.6);

  const soloRangeMiles =
    vehicle.rangeReal && vehicle.rangeReal > 0
      ? vehicle.rangeReal
      : Math.round(soloEff * batteryKwh);

  const caravanBreakdown = efficiencySummary?.byScenario.find(
    (s) => s.scenario === "caravan"
  );

  const hasCommunityCaravan = Boolean(
    caravanBreakdown &&
      caravanBreakdown.sampleCount > 0 &&
      caravanBreakdown.average > 0
  );

  let towingEfficiencyMiPerKwh: number;
  if (hasCommunityCaravan && caravanBreakdown) {
    towingEfficiencyMiPerKwh = caravanBreakdown.average;
  } else {
    // Base ~44% aero drag penalty for full-height caravan + 3.5% per 250kg over 1,000kg
    const weightPenalty =
      Math.max(0, (caravanMtplmKg - 1000) / 250) * 0.035;
    const multiplier = Math.max(0.42, 0.56 - weightPenalty);
    towingEfficiencyMiPerKwh = Number((soloEff * multiplier).toFixed(2));
  }

  const estimatedTowingRangeMiles = Math.max(
    45,
    Math.round(towingEfficiencyMiPerKwh * batteryKwh)
  );

  const rangeDropPercent =
    soloRangeMiles > 0
      ? Math.max(
          0,
          Math.round(
            ((soloRangeMiles - estimatedTowingRangeMiles) / soloRangeMiles) *
              100
          )
        )
      : 45;

  // 70% battery window (10% to 80%) added per rapid charging stop
  const milesAddedPer10to80Stop = Math.round(estimatedTowingRangeMiles * 0.7);

  const vehicleName =
    `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim();

  // Verdict logic
  let verdict: MatchVerdict;
  let verdictTitle: string;
  let verdictSummary: string;

  if (platedTowLimitKg <= 0) {
    verdict = "not-rated";
    verdictTitle = "Not Type-Approved for Towing";
    verdictSummary = `${vehicleName} has no braked towing rating in the UK. Fitting a towbar to pull a caravan is illegal.`;
  } else if (!isLegalTowLimit) {
    verdict = "illegal-over-limit";
    verdictTitle = `Over Plated Tow Limit by ${Math.abs(towLimitMarginKg).toLocaleString()} kg`;
    verdictSummary = `Your ${caravanMtplmKg.toLocaleString()} kg caravan exceeds this EV's ${platedTowLimitKg.toLocaleString()} kg manufacturer braked tow limit and cannot be towed legally on UK roads.`;
  } else if (kerbWeightRatioPercent > 100) {
    verdict = "over-100-kerbweight";
    verdictTitle = `Heavy Ratio (${kerbWeightRatioPercent}% of Kerbweight)`;
    verdictSummary = `Legally within the ${platedTowLimitKg.toLocaleString()} kg plated limit, but the caravan exceeds 100% of the car's ${kerbWeightKg.toLocaleString()} kg kerbweight—demanding careful noseweight loading and speed discipline.`;
  } else if (kerbWeightRatioPercent > 85) {
    verdict = "experienced-only-85-to-100";
    verdictTitle =
      experienceLevel === "novice-85"
        ? `Above 85% Novice Guideline (${kerbWeightRatioPercent}%)`
        : `Approved Experienced Match (${kerbWeightRatioPercent}% Ratio)`;
    verdictSummary =
      experienceLevel === "novice-85"
        ? `Legally within the ${platedTowLimitKg.toLocaleString()} kg limit, but sits above the UK 85% beginner guideline (max ${recommendedMaxMtplm85Kg.toLocaleString()} kg recommended for novice towers).`
        : `Legally within the ${platedTowLimitKg.toLocaleString()} kg limit and under 100% kerbweight—well suited for experienced towers with AL-KO ATC / stabiliser hitch.`;
  } else {
    verdict = "ideal-match";
    verdictTitle = `Ideal UK Outfit Match (${kerbWeightRatioPercent}% Ratio)`;
    verdictSummary = `Passes both the UK 85% stability guideline (${recommendedMaxMtplm85Kg.toLocaleString()} kg max) and the manufacturer's ${platedTowLimitKg.toLocaleString()} kg braked towing limit with ${towLimitMarginKg.toLocaleString()} kg to spare.`;
  }

  const checklistNotes: string[] = [];

  if (hasCommunityCaravan && caravanBreakdown) {
    checklistNotes.push(
      `Towing range uses ${caravanBreakdown.sampleCount} community-verified caravan ${
        caravanBreakdown.sampleCount === 1 ? "log" : "logs"
      } (${caravanBreakdown.average.toFixed(2)} mi/kWh).`
    );
  }

  if (vehicle.driveType === "AWD") {
    checklistNotes.push(
      "AWD dual-motor traction provides strong grip on wet grass pitches and steep slipways."
    );
  } else if (vehicle.driveType === "RWD") {
    checklistNotes.push(
      "Rear-wheel drive puts weight over the driven axle when hitching up—ideal on tarmac, take care on wet grass."
    );
  } else if (vehicle.driveType === "FWD") {
    checklistNotes.push(
      "Front-wheel drive: keep caravan noseweight near the optimal 75–100 kg mark so towball load doesn't lighten front-axle traction."
    );
  }

  if (vehicle.v2lCapable) {
    checklistNotes.push(
      "V2L (Vehicle-to-Load) supported: power your kettle, awning lights, or 12V leisure charger directly from the car on non-electric pitches."
    );
  }

  if (vehicle.heatPumpStandard) {
    checklistNotes.push(
      "Standard heat pump helps protect towing range during cold UK spring/autumn touring."
    );
  }

  if (exceedsStandardCatB3500Kg) {
    checklistNotes.push(
      `Combined train weight (~${estimatedCombinedTrainKg.toLocaleString()} kg) exceeds 3,500 kg—legal on a standard post-1997 UK Category B licence following the 2021 towing law change, provided the caravan stays within the car's plated limit.`
    );
  }

  return {
    verdict,
    verdictTitle,
    verdictSummary,
    isLegalTowLimit,
    platedTowLimitKg,
    towLimitMarginKg,
    kerbWeightKg,
    isEstimatedKerbWeight,
    kerbWeightRatioPercent,
    recommendedMaxMtplm85Kg,
    estimatedCombinedTrainKg,
    exceedsStandardCatB3500Kg,
    towingEfficiencyMiPerKwh,
    isCommunityTowingData: hasCommunityCaravan,
    caravanSampleCount: caravanBreakdown?.sampleCount ?? 0,
    estimatedTowingRangeMiles,
    soloRangeMiles,
    rangeDropPercent,
    charge10to80Mins: vehicle.charging10to80Mins,
    milesAddedPer10to80Stop,
    v2lCapable: vehicle.v2lCapable,
    heatPumpStandard: vehicle.heatPumpStandard,
    driveType: vehicle.driveType,
    torqueNm: vehicle.torqueNm,
    checklistNotes,
  };
}
