export const UK_TAX_CONSTANTS_2026_27 = {
  taxYear: "2026/27",

  // Vehicle Excise Duty (VED) - Zero-emission cars registered on/after 1 April 2025
  vedFirstYear: 10,
  vedStandardAnnual: 200,
  expensiveCarSupplementThreshold: 50000,
  expensiveCarSupplementAnnual: 440,
  expensiveCarSupplementYears: 5, // Applies in years 2 to 6

  // Company Car Benefit-in-Kind (BiK)
  bikRateCurrent: 0.04, // 4% for 2026/27
  bikRateNextYear: 0.05, // 5% for 2027/28

  // UK Government Electric Car Grant (ECG) - valid until March 2030
  ecgPriceCapBase: 37000,
  ecgPriceCapHigherTrim: 42000,
  ecgBand1Discount: 3750,
  ecgBand2Discount: 1500,

  // London Congestion Charge Cleaner Vehicle Discount (from 2 Jan 2026)
  londonCongestionChargeStandard: 18.0,
  londonCongestionChargeEvDiscount: 0.25, // 25% discount -> £13.50/day
} as const;

export type ElectricCarGrantBand = "band1" | "band2" | null;

export function getElectricCarGrantAmount(
  band: ElectricCarGrantBand
): number {
  if (band === "band1") return UK_TAX_CONSTANTS_2026_27.ecgBand1Discount;
  if (band === "band2") return UK_TAX_CONSTANTS_2026_27.ecgBand2Discount;
  return 0;
}

export function getEffectivePurchasePrice(
  price: number | null,
  grantBand: ElectricCarGrantBand
): number | null {
  if (price === null) return null;
  const discount = getElectricCarGrantAmount(grantBand);
  return Math.max(0, price - discount);
}
export const UK_BIK_SCHEDULE = [
  { taxYear: "2026/27", evRate: 0.04, label: "4% (Current)" },
  { taxYear: "2027/28", evRate: 0.05, label: "5%" },
  { taxYear: "2028/29", evRate: 0.07, label: "7%" },
  { taxYear: "2029/30", evRate: 0.09, label: "9%" },
] as const;

export type TaxRegion = "england-ni-wales" | "scotland";

export interface TaxBandOption {
  id: string;
  label: string;
  incomeTaxRate: number;
  employeeNiRate: number;
}

export const UK_TAX_BANDS: Record<TaxRegion, TaxBandOption[]> = {
  "england-ni-wales": [
    {
      id: "basic-20",
      label: "Basic Rate (20% Tax + 8% NI)",
      incomeTaxRate: 0.2,
      employeeNiRate: 0.08,
    },
    {
      id: "higher-40",
      label: "Higher Rate (40% Tax + 2% NI)",
      incomeTaxRate: 0.4,
      employeeNiRate: 0.02,
    },
    {
      id: "taper-60",
      label: "£100k–£125k Taper Zone (60% Effective Tax + 2% NI)",
      incomeTaxRate: 0.6,
      employeeNiRate: 0.02,
    },
    {
      id: "additional-45",
      label: "Additional Rate (45% Tax + 2% NI)",
      incomeTaxRate: 0.45,
      employeeNiRate: 0.02,
    },
  ],
  scotland: [
    {
      id: "scot-intermediate-21",
      label: "Scottish Intermediate (21% Tax + 8% NI)",
      incomeTaxRate: 0.21,
      employeeNiRate: 0.08,
    },
    {
      id: "scot-higher-42",
      label: "Scottish Higher (42% Tax + 2% NI)",
      incomeTaxRate: 0.42,
      employeeNiRate: 0.02,
    },
    {
      id: "scot-advanced-45",
      label: "Scottish Advanced (45% Tax + 2% NI)",
      incomeTaxRate: 0.45,
      employeeNiRate: 0.02,
    },
    {
      id: "scot-taper-67",
      label: "Scottish £100k–£125k Taper (67.5% Effective + 2% NI)",
      incomeTaxRate: 0.675,
      employeeNiRate: 0.02,
    },
    {
      id: "scot-top-48",
      label: "Scottish Top Rate (48% Tax + 2% NI)",
      incomeTaxRate: 0.48,
      employeeNiRate: 0.02,
    },
  ],
};
