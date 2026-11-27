export interface CalculationInput {
  annualMiles: number;
  homeRate: number;
  publicRate: number;
  homePercentage: number;
  efficiency: number;
}

export interface CalculationResult {
  annualCost: number;
  costPerMile: number;
  homeCost: number;
  publicCost: number;
  annualKWh: number;
  petrolEquivalent: number;
  annualSaving: number;
}

export function calculateEVCosts(
  input: CalculationInput
): CalculationResult {
  const annualKWh =
    input.annualMiles / input.efficiency;

  const homeKWh =
    annualKWh * (input.homePercentage / 100);

  const publicKWh =
    annualKWh - homeKWh;

  const homeCost =
    homeKWh * (input.homeRate / 100);

  const publicCost =
    publicKWh * (input.publicRate / 100);

  const annualCost =
    homeCost + publicCost;

  const costPerMile =
    annualCost / input.annualMiles;

  const petrolPrice = 1.42;
  const mpg = 45;

  const litresUsed =
    (input.annualMiles / mpg) * 4.546;

  const petrolEquivalent =
    litresUsed * petrolPrice;

  const annualSaving =
    petrolEquivalent - annualCost;

  return {
    annualCost,
    costPerMile,
    homeCost,
    publicCost,
    annualKWh,
    petrolEquivalent,
    annualSaving,
  };
}