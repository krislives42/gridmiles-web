"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import {
  getElectricCarGrantAmount,
  TaxRegion,
  UK_BIK_SCHEDULE,
  UK_TAX_BANDS,
} from "@/app/lib/ukTaxConstants";
import { Vehicle } from "@/app/types/vehicle";

type CompanyCarBikClientProps = {
  vehicles: Vehicle[];
  initialVehicleSlug?: string;
};

type SchemeMode = "company-car" | "salary-sacrifice";

export default function CompanyCarBikClient({
  vehicles,
  initialVehicleSlug,
}: CompanyCarBikClientProps) {
  const sortedVehicles = useMemo(
    () =>
      [...vehicles].sort((a, b) =>
        `${a.make} ${a.model} ${a.variant}`.localeCompare(
          `${b.make} ${b.model} ${b.variant}`
        )
      ),
    [vehicles]
  );

  const defaultVehicle =
    sortedVehicles.find((v) => v.slug === initialVehicleSlug) ??
    sortedVehicles.find((v) => v.slug === "byd-seal-design") ??
    sortedVehicles[0];

  const [selectedSlug, setSelectedSlug] = useState<string>(
    defaultVehicle?.slug ?? ""
  );
  const [customP11d, setCustomP11d] = useState<number>(
    defaultVehicle?.price ?? 45995
  );
  const [schemeMode, setSchemeMode] = useState<SchemeMode>("company-car");
  const [taxRegion, setTaxRegion] = useState<TaxRegion>("england-ni-wales");
  const [taxBandId, setTaxBandId] = useState<string>("higher-40");

  // Salary sacrifice & comparison inputs
  const [grossMonthlySacrifice, setGrossMonthlySacrifice] =
    useState<number>(620);
  const [employeeCapitalContribution, setEmployeeCapitalContribution] =
    useState<number>(0);
  const [iceComparisonP11d, setIceComparisonP11d] = useState<number>(42000);
  const [iceComparisonBikRate, setIceComparisonBikRate] =
    useState<number>(0.33);

  const selectedVehicle = useMemo(
    () => sortedVehicles.find((v) => v.slug === selectedSlug) ?? null,
    [sortedVehicles, selectedSlug]
  );

  const activeTaxBands = UK_TAX_BANDS[taxRegion];
  const activeBand =
    activeTaxBands.find((b) => b.id === taxBandId) ?? activeTaxBands[1];

  const handleVehicleSelect = (slug: string) => {
    setSelectedSlug(slug);
    const found = sortedVehicles.find((v) => v.slug === slug);
    if (found?.price) {
      setCustomP11d(found.price);
    }
  };

  const handleRegionChange = (region: TaxRegion) => {
    setTaxRegion(region);
    setTaxBandId(UK_TAX_BANDS[region][1].id);
  };

  // HMRC P11D deduction for employee capital contributions is capped at £5,000
  const allowableCapitalDeduction = Math.min(
    Math.max(0, employeeCapitalContribution),
    5000
  );
  const taxableP11d = Math.max(0, customP11d - allowableCapitalDeduction);

  // Multi-year projection (2026/27 - 2029/30)
  const yearlySchedule = useMemo(() => {
    return UK_BIK_SCHEDULE.map((row) => {
      const annualBikValue = taxableP11d * row.evRate;
      const annualBikTax = annualBikValue * activeBand.incomeTaxRate;
      const monthlyBikTax = annualBikTax / 12;

      // Salary sacrifice net monthly cost = Gross sacrifice - (Tax + NI saved) + Monthly BiK tax
      const monthlyTaxAndNiSaved =
        grossMonthlySacrifice *
        (activeBand.incomeTaxRate + activeBand.employeeNiRate);
      const netSalarySacrificeMonthly =
        grossMonthlySacrifice - monthlyTaxAndNiSaved + monthlyBikTax;

      // Equivalent ICE company car BiK tax for comparison
      const iceAnnualBikTax =
        iceComparisonP11d * iceComparisonBikRate * activeBand.incomeTaxRate;
      const iceMonthlyBikTax = iceAnnualBikTax / 12;

      return {
        ...row,
        annualBikValue,
        annualBikTax,
        monthlyBikTax,
        monthlyTaxAndNiSaved,
        netSalarySacrificeMonthly,
        iceMonthlyBikTax,
        monthlySavingVsIce: iceMonthlyBikTax - monthlyBikTax,
        annualSavingVsIce: iceAnnualBikTax - annualBikTax,
      };
    });
  }, [
    taxableP11d,
    activeBand,
    grossMonthlySacrifice,
    iceComparisonP11d,
    iceComparisonBikRate,
  ]);

  const currentYear = yearlySchedule[0]; // 2026/27 (4%)
  const fourYearTotalBikTax = yearlySchedule.reduce(
    (sum, y) => sum + y.annualBikTax,
    0
  );
  const fourYearIceSaving = yearlySchedule.reduce(
    (sum, y) => sum + y.annualSavingVsIce,
    0
  );

  const grantAmount = selectedVehicle
    ? getElectricCarGrantAmount(selectedVehicle.electricCarGrantBand)
    : 0;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl space-y-10 pb-16">
        {/* Header */}
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-cyan-400">
            UK Fleet & Salary Sacrifice Tool
          </p>
          <h1 className="mt-2 text-4xl font-bold lg:text-5xl">
            EV Company Car & Salary Sacrifice BiK Calculator
          </h1>
          <p className="mt-3 max-w-3xl text-lg text-slate-300">
            Calculate your exact HMRC Benefit-in-Kind (BiK) tax from{" "}
            <strong className="text-white">2026/27 (4%)</strong> through{" "}
            <strong className="text-white">2029/30 (9%)</strong>, or work out
            your true net take-home pay drop on an employer Salary Sacrifice EV
            scheme.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-2xl border border-slate-800 bg-slate-900 p-1.5">
          <button
            type="button"
            onClick={() => setSchemeMode("company-car")}
            className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              schemeMode === "company-car"
                ? "bg-cyan-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Company Car (BiK Tax Only)
          </button>

          <button
            type="button"
            onClick={() => setSchemeMode("salary-sacrifice")}
            className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              schemeMode === "salary-sacrifice"
                ? "bg-cyan-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Salary Sacrifice (Net Take-Home Cost)
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Controls */}
          <section className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:col-span-5">
            <h2 className="text-xl font-bold">1. Vehicle & Tax Profile</h2>

            {/* Vehicle Picker */}
            <div>
              <label
                htmlFor="bikVehicleSelect"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                Select EV from GridMiles Database
              </label>
              <select
                id="bikVehicleSelect"
                value={selectedSlug}
                onChange={(e) => handleVehicleSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                {sortedVehicles.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {v.make} {v.model} {v.variant} (
                    {v.price ? `£${v.price.toLocaleString()}` : "TBC"})
                  </option>
                ))}
              </select>

              {selectedVehicle && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    Real Range:{" "}
                    <strong className="text-slate-200">
                      {selectedVehicle.rangeReal ?? "N/A"} mi
                    </strong>{" "}
                    • Tow:{" "}
                    <strong className="text-slate-200">
                      {selectedVehicle.towLimit
                        ? `${selectedVehicle.towLimit} kg`
                        : "N/A"}
                    </strong>
                  </span>
                  <Link
                    href={`/vehicles/${selectedVehicle.slug}?source=bik-calculator`}
                    className="text-cyan-400 hover:text-cyan-300"
                  >
                    View Spec →
                  </Link>
                </div>
              )}
            </div>

            {/* P11D Value */}
            <div>
              <label
                htmlFor="p11dInput"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                P11D Value (£ incl. VAT, delivery & factory options)
              </label>
              <input
                id="p11dInput"
                type="number"
                min={10000}
                max={250000}
                step={250}
                value={customP11d}
                onChange={(e) => setCustomP11d(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              />
              {grantAmount > 0 && (
                <p className="mt-1.5 text-xs text-emerald-400">
                  Note: If your leasing provider passes on the £
                  {grantAmount.toLocaleString()} UK Electric Car Grant as a
                  capital reduction, check whether your fleet P11D reflects list
                  RRP or discounted cap.
                </p>
              )}
            </div>

            {/* Tax Region */}
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-300">
                UK Tax Jurisdiction
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleRegionChange("england-ni-wales")}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    taxRegion === "england-ni-wales"
                      ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  England, Wales & NI
                </button>
                <button
                  type="button"
                  onClick={() => handleRegionChange("scotland")}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    taxRegion === "scotland"
                      ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  Scotland (Scottish Tax)
                </button>
              </div>
            </div>

            {/* Income Tax Band */}
            <div>
              <label
                htmlFor="taxBandSelect"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                Your Marginal Income Tax Band
              </label>
              <select
                id="taxBandSelect"
                value={taxBandId}
                onChange={(e) => setTaxBandId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                {activeTaxBands.map((band) => (
                  <option key={band.id} value={band.id}>
                    {band.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Salary Sacrifice Monthly Gross Input */}
            {schemeMode === "salary-sacrifice" && (
              <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4">
                <label
                  htmlFor="grossSacrificeInput"
                  className="mb-1.5 block text-sm font-medium text-cyan-300"
                >
                  Monthly Gross Salary Sacrifice (£/month)
                </label>
                <input
                  id="grossSacrificeInput"
                  type="number"
                  min={100}
                  max={3000}
                  step={10}
                  value={grossMonthlySacrifice}
                  onChange={(e) =>
                    setGrossMonthlySacrifice(Number(e.target.value) || 0)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-slate-400">
                  Enter the gross monthly lease quote from Octopus EV, Tusker,
                  Lex, Zenith, or Arval (usually includes insurance, tyres &
                  servicing).
                </p>
              </div>
            )}

            {/* Advanced / Optional Inputs */}
            <details className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-slate-300">
                Optional: Capital Contribution & Petrol Comparison
              </summary>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="capContrib"
                    className="mb-1 block text-xs text-slate-400"
                  >
                    Upfront Employee Capital Contribution (£ — HMRC caps P11D
                    reduction at £5,000)
                  </label>
                  <input
                    id="capContrib"
                    type="number"
                    min={0}
                    max={20000}
                    step={250}
                    value={employeeCapitalContribution}
                    onChange={(e) =>
                      setEmployeeCapitalContribution(
                        Number(e.target.value) || 0
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="iceP11d"
                      className="mb-1 block text-xs text-slate-400"
                    >
                      Petrol/Hybrid P11D (£)
                    </label>
                    <input
                      id="iceP11d"
                      type="number"
                      min={15000}
                      max={150000}
                      step={500}
                      value={iceComparisonP11d}
                      onChange={(e) =>
                        setIceComparisonP11d(Number(e.target.value) || 0)
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="iceBik"
                      className="mb-1 block text-xs text-slate-400"
                    >
                      ICE BiK Band
                    </label>
                    <select
                      id="iceBik"
                      value={iceComparisonBikRate}
                      onChange={(e) =>
                        setIceComparisonBikRate(Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                    >
                      <option value={0.25}>25% (Low-CO2 PHEV)</option>
                      <option value={0.3}>30% (125–129 g/km)</option>
                      <option value={0.33}>33% (140–144 g/km)</option>
                      <option value={0.37}>37% Max (160+ g/km)</option>
                    </select>
                  </div>
                </div>
              </div>
            </details>
          </section>

          {/* Right Results */}
          <section className="space-y-6 lg:col-span-7">
            {/* Primary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {schemeMode === "company-car" ? (
                <>
                  <div className="rounded-3xl border border-cyan-500/40 bg-slate-900 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                      2026/27 Monthly BiK Tax (4% Rate)
                    </p>
                    <p className="mt-2 text-4xl font-bold text-white">
                      £{currentYear.monthlyBikTax.toFixed(2)}
                      <span className="text-base font-normal text-slate-400">
                        {" "}
                        /mo
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      £{Math.round(currentYear.annualBikTax).toLocaleString()}{" "}
                      annual PAYE tax on £
                      {Math.round(currentYear.annualBikValue).toLocaleString()}{" "}
                      taxable benefit
                    </p>
                  </div>

                  <div className="rounded-3xl border border-emerald-500/40 bg-slate-900 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      Tax Saved vs Petrol Company Car
                    </p>
                    <p className="mt-2 text-4xl font-bold text-emerald-400">
                      £{Math.round(currentYear.annualSavingVsIce).toLocaleString()}
                      <span className="text-base font-normal text-slate-400">
                        {" "}
                        /yr
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      £{Math.round(fourYearIceSaving).toLocaleString()} saved
                      over 4 years vs a{" "}
                      {Math.round(iceComparisonBikRate * 100)}% BiK ICE car
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-3xl border border-emerald-500/40 bg-slate-900 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      2026/27 Net Take-Home Cost
                    </p>
                    <p className="mt-2 text-4xl font-bold text-emerald-400">
                      £{currentYear.netSalarySacrificeMonthly.toFixed(2)}
                      <span className="text-base font-normal text-slate-400">
                        {" "}
                        /mo
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      Saves £{currentYear.monthlyTaxAndNiSaved.toFixed(2)}/mo in
                      Tax & NI, minus £{currentYear.monthlyBikTax.toFixed(2)}/mo
                      BiK
                    </p>
                  </div>

                  <div className="rounded-3xl border border-cyan-500/40 bg-slate-900 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                      Effective Discount on Gross Quote
                    </p>
                    <p className="mt-2 text-4xl font-bold text-white">
                      {grossMonthlySacrifice > 0
                        ? Math.round(
                            ((grossMonthlySacrifice -
                              currentYear.netSalarySacrificeMonthly) /
                              grossMonthlySacrifice) *
                              100
                          )
                        : 0}
                      %
                      <span className="text-base font-normal text-slate-400">
                        {" "}
                        off
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      Gross £{grossMonthlySacrifice.toLocaleString()}/mo reduced
                      by £
                      {(
                        grossMonthlySacrifice -
                        currentYear.netSalarySacrificeMonthly
                      ).toFixed(2)}
                      /mo
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* 4-Year HMRC BiK Trajectory Table */}
            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900">
              <div className="border-b border-slate-800 p-6">
                <h2 className="text-xl font-bold">
                  4-Year UK BiK Forecast (2026/27 – 2029/30)
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  HMRC increases EV BiK rates by 1% in 2027/28, then 2% per
                  year through 2029/30. Total 4-year BiK tax:{" "}
                  <strong className="text-white">
                    £{Math.round(fourYearTotalBikTax).toLocaleString()}
                  </strong>
                  .
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-6 py-3.5">Tax Year</th>
                      <th className="px-6 py-3.5">EV BiK %</th>
                      <th className="px-6 py-3.5">Monthly BiK Tax</th>
                      <th className="px-6 py-3.5">Annual BiK Tax</th>
                      {schemeMode === "salary-sacrifice" && (
                        <th className="px-6 py-3.5 text-emerald-400">
                          Net Monthly Cost
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {yearlySchedule.map((row, index) => (
                      <tr
                        key={row.taxYear}
                        className={
                          index === 0 ? "bg-cyan-500/5 font-medium" : ""
                        }
                      >
                        <td className="px-6 py-4 text-white">{row.taxYear}</td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                            {row.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-200">
                          £{row.monthlyBikTax.toFixed(2)}/mo
                        </td>
                        <td className="px-6 py-4 text-slate-300">
                          £{Math.round(row.annualBikTax).toLocaleString()}/yr
                        </td>
                        {schemeMode === "salary-sacrifice" && (
                          <td className="px-6 py-4 font-semibold text-emerald-400">
                            £{row.netSalarySacrificeMonthly.toFixed(2)}/mo
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Key UK Fleet Rules Explainer */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-bold">
                Key UK EV Company Car & Salary Sacrifice Rules
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                <li>
                  <strong className="text-white">
                    No £50k VED Luxury Car Surcharge Penalty on BiK:
                  </strong>{" "}
                  While EVs over £50,000 pay the Expensive Car VED Supplement
                  from year two, your leasing company absorbs VED inside the
                  corporate lease—your personal BiK tax is strictly{" "}
                  <code>P11D × BiK % × Marginal Tax Rate</code>.
                </li>
                <li>
                  <strong className="text-white">
                    £100,000 Personal Allowance Trap:
                  </strong>{" "}
                  If your gross salary is between £100,000 and £125,140, every
                  £2 sacrificed restores £1 of your Personal Allowance—creating
                  an effective <strong className="text-emerald-400">60%</strong>{" "}
                  income tax saving (67.5% in Scotland) plus 2% NI.
                </li>
                <li>
                  <strong className="text-white">
                    Home & Public Charging Reimbursement:
                  </strong>{" "}
                  Employers can reimburse business miles tax-free using HMRC’s
                  Advisory Electric Rate (AER), or reimburse actual home
                  charging electricity costs directly without triggering a fuel
                  benefit charge.
                </li>
              </ul>

              {selectedVehicle && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                  <Link
                    href={`/calculator?vehicle=${selectedVehicle.slug}`}
                    className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-cyan-700"
                  >
                    Compare Charging & Running Costs →
                  </Link>
                  <Link
                    href={`/compare?vehicle=${selectedVehicle.slug}`}
                    className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800"
                  >
                    Side-by-Side Spec Compare
                  </Link>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}
