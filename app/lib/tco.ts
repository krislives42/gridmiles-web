import {
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
  TaxBandOption,
  UK_BIK_SCHEDULE,
  UK_TAX_CONSTANTS_2026_27,
} from "@/app/lib/ukTaxConstants";
import { Vehicle } from "@/app/types/vehicle";

export interface FourYearTcoInput {
  vehicle: Vehicle;
  p11dPrice: number;
  taxBand: TaxBandOption;
  grossMonthlySacrifice: number;
  employeeCapitalContribution: number;
  annualMileage: number;
  homeChargeSharePercent: number; // 0 to 100
  homeOffPeakPencePerKwh: number;
  publicRapidPencePerKwh: number;
  newDepreciation4YrPercent?: number; // Default 52%
  usedDepreciation4YrPercent?: number; // Default 40%
  annualInsuranceAndServicing?: number; // Default £1,150/yr for private/used
}

export interface AcquisitionPathBreakdown {
  id: "salary-sacrifice" | "new-private" | "used-ev";
  title: string;
  subtitle: string;
  fourYearNetCost: number;
  effectiveMonthlyCost: number;
  netDepreciationOrLease: number;
  fourYearTaxAndVed: number;
  fourYearElectricity: number;
  fourYearInsuranceAndMaintenance: number;
  notes: string[];
  available: boolean;
}

export interface FourYearTcoResult {
  paths: AcquisitionPathBreakdown[];
  winner: AcquisitionPathBreakdown;
  fourYearElectricityCost: number;
  triggersExpensiveCarSupplement: boolean;
  grantDiscount: number;
  isInTaperZone: boolean;
}

/**
 * Estimates annual UK EV insurance + servicing + tyres for private/used ownership
 * using Thatcham VRR (1-99) or ABI group (1-50) where available.
 */
function estimateAnnualOwnershipCare(vehicle: Vehicle): number {
  let insuranceEstimate = 820;

  if (vehicle.vehicleRiskRating !== null) {
    // VRR 1-99 scale roughly maps £450-£1,450/yr
    insuranceEstimate = Math.round(450 + vehicle.vehicleRiskRating * 10);
  } else if (vehicle.insuranceGroup !== null) {
    // ABI 1-50 scale roughly maps £450-£1,450/yr
    insuranceEstimate = Math.round(450 + vehicle.insuranceGroup * 20);
  }

  // Servicing + tyres allowance (~£360/yr average over 4 years)
  return insuranceEstimate + 360;
}

export function calculateFourYearUkTco(
  input: FourYearTcoInput
): FourYearTcoResult {
  const {
    vehicle,
    p11dPrice,
    taxBand,
    grossMonthlySacrifice,
    employeeCapitalContribution,
    annualMileage,
    homeChargeSharePercent,
    homeOffPeakPencePerKwh,
    publicRapidPencePerKwh,
    newDepreciation4YrPercent = 52,
    usedDepreciation4YrPercent = 40,
  } = input;

  const realEfficiency = vehicle.efficiency && vehicle.efficiency > 0 ? vehicle.efficiency : 3.6;
  const homeShare = Math.min(1, Math.max(0, homeChargeSharePercent / 100));
  const publicShare = 1 - homeShare;

  const blendedPencePerKwh =
    homeShare * homeOffPeakPencePerKwh + publicShare * publicRapidPencePerKwh;

  const annualKwh = annualMileage / realEfficiency;
  const annualElectricityCost = (annualKwh * blendedPencePerKwh) / 100;
  const fourYearElectricityCost = annualElectricityCost * 4;

  // 1. SALARY SACRIFICE (4-Year Net Take-Home Pay Impact)
  const allowableCapContrib = Math.min(
    Math.max(0, employeeCapitalContribution),
    5000
  );
  const taxableP11d = Math.max(0, p11dPrice - allowableCapContrib);

  const fourYearBikTax = UK_BIK_SCHEDULE.reduce((sum, row) => {
    return sum + taxableP11d * row.evRate * taxBand.incomeTaxRate;
  }, 0);

  const combinedTaxAndNiRate = taxBand.incomeTaxRate + taxBand.employeeNiRate;
  const grossFourYearSacrifice = grossMonthlySacrifice * 48;
  const fourYearIncomeTaxAndNiSaved =
    grossFourYearSacrifice * combinedTaxAndNiRate;

  const netSalarySacrificeLeaseAndTax =
    grossFourYearSacrifice -
    fourYearIncomeTaxAndNiSaved +
    fourYearBikTax +
    Math.max(0, employeeCapitalContribution);

  const salarySacrificeTotal =
    netSalarySacrificeLeaseAndTax + fourYearElectricityCost;

  const salarySacrificePath: AcquisitionPathBreakdown = {
    id: "salary-sacrifice",
    title: "Salary Sacrifice EV",
    subtitle: "Includes insurance, tyres, servicing & VED",
    fourYearNetCost: salarySacrificeTotal,
    effectiveMonthlyCost: salarySacrificeTotal / 48,
    netDepreciationOrLease:
      grossFourYearSacrifice -
      fourYearIncomeTaxAndNiSaved +
      Math.max(0, employeeCapitalContribution),
    fourYearTaxAndVed: fourYearBikTax,
    fourYearElectricity: fourYearElectricityCost,
    fourYearInsuranceAndMaintenance: 0, // Bundled in gross lease
    notes: [
      `Saves £${Math.round(fourYearIncomeTaxAndNiSaved).toLocaleString()} in Income Tax & NI over 48 months`,
      `Includes 4% → 9% HMRC BiK escalator (£${Math.round(fourYearBikTax).toLocaleString()} total BiK tax)`,
      "Insurance, tyres, servicing & £440/yr VED supplement included in lease",
    ],
    available: grossMonthlySacrifice > 0,
  };

  // 2. NEW PRIVATE PURCHASE (Cash / Personal Finance over 4 Years)
  const grantDiscount = getElectricCarGrantAmount(vehicle.electricCarGrantBand);
  const effectiveNewPrice =
    getEffectivePurchasePrice(p11dPrice, vehicle.electricCarGrantBand) ??
    p11dPrice;

  const triggersExpensiveCarSupplement =
    p11dPrice > UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementThreshold;

  // Year 1 VED (£10) + Years 2, 3, 4 VED (£200/yr + £440/yr ECS if > £50k list price)
  const newFourYearVed =
    UK_TAX_CONSTANTS_2026_27.vedFirstYear +
    3 *
      (UK_TAX_CONSTANTS_2026_27.vedStandardAnnual +
        (triggersExpensiveCarSupplement
          ? UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementAnnual
          : 0));

  const newDepreciationLoss =
    effectiveNewPrice * (newDepreciation4YrPercent / 100);
  const annualCare =
    input.annualInsuranceAndServicing ?? estimateAnnualOwnershipCare(vehicle);
  const fourYearCare = annualCare * 4;

  const newPrivateTotal =
    newDepreciationLoss +
    newFourYearVed +
    fourYearCare +
    fourYearElectricityCost;

  const newPrivateNotes: string[] = [
    `Assumes ${newDepreciation4YrPercent}% 4-year depreciation (£${Math.round(newDepreciationLoss).toLocaleString()} net capital loss)`,
  ];
  if (grantDiscount > 0) {
    newPrivateNotes.push(
      `Includes £${grantDiscount.toLocaleString()} GOV.UK Electric Car Grant discount upfront`
    );
  }
  if (triggersExpensiveCarSupplement) {
    newPrivateNotes.push(
      `Includes £1,320 Expensive Car VED Supplement across Years 2–4 (RRP over £50k)`
    );
  }

  const newPrivatePath: AcquisitionPathBreakdown = {
    id: "new-private",
    title: "Buy New (Private)",
    subtitle: "Post-tax purchase, VED, insurance & depreciation",
    fourYearNetCost: newPrivateTotal,
    effectiveMonthlyCost: newPrivateTotal / 48,
    netDepreciationOrLease: newDepreciationLoss,
    fourYearTaxAndVed: newFourYearVed,
    fourYearElectricity: fourYearElectricityCost,
    fourYearInsuranceAndMaintenance: fourYearCare,
    notes: newPrivateNotes,
    available: effectiveNewPrice > 0,
  };

  // 3. 2-YEAR-OLD USED EV (Owned Years 3 to 6 of vehicle life)
  const estimatedUsedStartPrice =
    vehicle.estimatedUsedPrice && vehicle.estimatedUsedPrice > 0
      ? vehicle.estimatedUsedPrice
      : Math.round(p11dPrice * 0.62);

  // A 2-year-old post-April 2025 EV still pays Years 3, 4 & 5 of the £440/yr Expensive Car Supplement!
  const usedFourYearVed =
    4 * UK_TAX_CONSTANTS_2026_27.vedStandardAnnual +
    (triggersExpensiveCarSupplement
      ? 3 * UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementAnnual
      : 0);

  const usedDepreciationLoss =
    estimatedUsedStartPrice * (usedDepreciation4YrPercent / 100);
  // Slightly higher out-of-warranty maintenance buffer (+£150/yr) in Years 4-6
  const usedFourYearCare = (annualCare + 150) * 4;

  const usedEvTotal =
    usedDepreciationLoss +
    usedFourYearVed +
    usedFourYearCare +
    fourYearElectricityCost;

  const usedNotes: string[] = [
    `Based on ~£${estimatedUsedStartPrice.toLocaleString()} 2-year-old UK market price (${usedDepreciation4YrPercent}% 4-yr depreciation)`,
    "Avoids steep Year 1–2 initial new-car depreciation drop",
  ];
  if (triggersExpensiveCarSupplement) {
    usedNotes.push(
      "Still incurs £1,320 Expensive Car VED Supplement in Years 3–5 because original RRP exceeded £50k"
    );
  }

  const usedEvPath: AcquisitionPathBreakdown = {
    id: "used-ev",
    title: "Buy 2-Year-Old Used",
    subtitle: "Lower upfront capital & gentler depreciation curve",
    fourYearNetCost: usedEvTotal,
    effectiveMonthlyCost: usedEvTotal / 48,
    netDepreciationOrLease: usedDepreciationLoss,
    fourYearTaxAndVed: usedFourYearVed,
    fourYearElectricity: fourYearElectricityCost,
    fourYearInsuranceAndMaintenance: usedFourYearCare,
    notes: usedNotes,
    available: estimatedUsedStartPrice > 0,
  };

  const paths = [salarySacrificePath, newPrivatePath, usedEvPath];
  const winner = [...paths]
    .filter((p) => p.available)
    .sort((a, b) => a.fourYearNetCost - b.fourYearNetCost)[0] ?? newPrivatePath;

  return {
    paths,
    winner,
    fourYearElectricityCost,
    triggersExpensiveCarSupplement,
    grantDiscount,
    isInTaperZone: taxBand.incomeTaxRate >= 0.6,
  };
}
