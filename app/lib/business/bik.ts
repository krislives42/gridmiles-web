export interface BikInput {
  p11dValueGbp: number;
  taxYear: "2025/26" | "2026/27" | "2027/28" | "2028/29" | "2029/30";
  bikRatePct: number;
  taxBand: 0.2 | 0.4 | 0.45;
  employerNicRatePct: number; // UK Class 1A NIC (15% from April 2025)
  employeeCount: number;
  grossMonthlyLeaseGbp: number;
  salarySacrificeActive: boolean;
}

export interface BikYearRow {
  taxYear: "2025/26" | "2026/27" | "2027/28" | "2028/29" | "2029/30";
  ratePct: number;
  taxableValueGbp: number;
  annualEmployeeTaxGbp: number;
  monthlyEmployeeTaxGbp: number;
  annualEmployerNicGbp: number;
  totalFleetEmployerNicGbp: number;
}

export const EV_BIK_SCHEDULE: Record<BikInput["taxYear"], number> = {
  "2025/26": 3,
  "2026/27": 4,
  "2027/28": 5,
  "2028/29": 7,
  "2029/30": 9,
};

export function calculateBikProjection(input: BikInput): {
  activeRow: BikYearRow;
  schedule: BikYearRow[];
  netMonthlySacrificeCostGbp: number;
  employerMonthlyNicSavingGbp: number;
} {
  const years = Object.keys(EV_BIK_SCHEDULE) as BikInput["taxYear"][];

  const schedule: BikYearRow[] = years.map((year) => {
    const ratePct = year === input.taxYear ? input.bikRatePct : EV_BIK_SCHEDULE[year];
    const taxableValueGbp = input.p11dValueGbp * (ratePct / 100);
    const annualEmployeeTaxGbp = taxableValueGbp * input.taxBand;
    const monthlyEmployeeTaxGbp = annualEmployeeTaxGbp / 12;
    const annualEmployerNicGbp = taxableValueGbp * (input.employerNicRatePct / 100);

    return {
      taxYear: year,
      ratePct,
      taxableValueGbp,
      annualEmployeeTaxGbp,
      monthlyEmployeeTaxGbp,
      annualEmployerNicGbp,
      totalFleetEmployerNicGbp: annualEmployerNicGbp * Math.max(1, input.employeeCount),
    };
  });

  const activeRow = schedule.find((r) => r.taxYear === input.taxYear) ?? schedule[1];

  // Simplified salary-sacrifice illustration (20%/40%/45% IT + 8%/2% Employee NIC on gross lease)
  const employeeNicRate = input.taxBand >= 0.4 ? 0.02 : 0.08;
  const effectiveSalaryReduction = input.salarySacrificeActive
    ? input.grossMonthlyLeaseGbp * (1 - input.taxBand - employeeNicRate)
    : 0;

  const netMonthlySacrificeCostGbp =
    effectiveSalaryReduction + activeRow.monthlyEmployeeTaxGbp;

  // Employer Class 1A NIC saving on gross lease minus Class 1A NIC due on BiK
  const employerMonthlyNicSavingGbp = input.salarySacrificeActive
    ? input.grossMonthlyLeaseGbp * (input.employerNicRatePct / 100) -
      activeRow.annualEmployerNicGbp / 12
    : 0;

  return {
    activeRow,
    schedule,
    netMonthlySacrificeCostGbp,
    employerMonthlyNicSavingGbp,
  };
}
