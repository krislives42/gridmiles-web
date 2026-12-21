export interface FleetAuditInput {
  vehicleCount: number;
  annualMilesPerVehicle: number;
  evEfficiencyMilesPerKwh: number;
  homeChargingShare: number; // 0 to 1
  homeTariffPencePerKwh: number;
  publicTariffPencePerKwh: number;
  iceMpg: number;
  fuelPencePerLitre: number;
  towingShare: number; // 0 to 1
  towingPenaltyPct: number; // e.g. 0.42 for ~42% range/efficiency hit
  bikRatePct: number; // e.g. 2, 3, 4, 5 etc.
  avgP11dValueGbp: number;
}

export interface FleetAuditResult {
  totalAnnualMiles: number;
  blendedEvPencePerMile: number;
  effectiveEvPencePerMile: number;
  icePencePerMile: number;
  annualEnergySpendGbp: number;
  annualFuelSpendGbp: number;
  annualSavingsGbp: number;
  estimatedAnnualDriverBiKTaxGbp: number;
}

const LITRES_PER_GALLON_UK = 4.54609;

export function calculateFleetAudit(input: FleetAuditInput): FleetAuditResult {
  const vehicles = Math.max(1, input.vehicleCount);
  const milesPerCar = Math.max(0, input.annualMilesPerVehicle);
  const totalAnnualMiles = vehicles * milesPerCar;

  const homeShare = Math.min(1, Math.max(0, input.homeChargingShare));
  const blendedPencePerKwh =
    input.homeTariffPencePerKwh * homeShare +
    input.publicTariffPencePerKwh * (1 - homeShare);

  const baseEvMilesPerKwh = Math.max(0.5, input.evEfficiencyMilesPerKwh);
  const blendedEvPencePerMile = blendedPencePerKwh / baseEvMilesPerKwh;

  const towShare = Math.min(1, Math.max(0, input.towingShare));
  const towMultiplier = 1 - Math.min(0.75, Math.max(0, input.towingPenaltyPct));
  const effectiveEfficiency =
    baseEvMilesPerKwh * (1 - towShare) + baseEvMilesPerKwh * towMultiplier * towShare;

  const effectiveEvPencePerMile = blendedPencePerKwh / Math.max(0.5, effectiveEfficiency);

  const iceGallonsPerMile = 1 / Math.max(5, input.iceMpg);
  const iceLitresPerMile = iceGallonsPerMile * LITRES_PER_GALLON_UK;
  const icePencePerMile = iceLitresPerMile * input.fuelPencePerLitre;

  const annualEnergySpendGbp = (totalAnnualMiles * effectiveEvPencePerMile) / 100;
  const annualFuelSpendGbp = (totalAnnualMiles * icePencePerMile) / 100;
  const annualSavingsGbp = annualFuelSpendGbp - annualEnergySpendGbp;

  const estimatedAnnualDriverBiKTaxGbp =
    input.avgP11dValueGbp * (input.bikRatePct / 100) * 0.2; // baseline 20% taxpayer illustration

  return {
    totalAnnualMiles,
    blendedEvPencePerMile,
    effectiveEvPencePerMile,
    icePencePerMile,
    annualEnergySpendGbp,
    annualFuelSpendGbp,
    annualSavingsGbp,
    estimatedAnnualDriverBiKTaxGbp,
  };
}
