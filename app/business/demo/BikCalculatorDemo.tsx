"use client";

import { useEffect, useMemo, useState } from "react";

import {
  calculateBikProjection,
  EV_BIK_SCHEDULE,
  type BikInput,
} from "@/app/lib/business/bik";

const VEHICLE_PRESETS = [
  { label: "Tesla Model Y (Long Range)", p11d: 51990 },
  { label: "BYD Seal Design", p11d: 45695 },
  { label: "Kia EV6 GT-Line", p11d: 49245 },
  { label: "BMW i4 eDrive40", p11d: 57890 },
];

export default function BikCalculatorDemo({
  defaultOpenEmbed = false,
}: {
  defaultOpenEmbed?: boolean;
}) {
  const [p11dValueGbp, setP11dValueGbp] = useState(51990);
  const [taxYear, setTaxYear] = useState<BikInput["taxYear"]>("2026/27");
  const [bikRatePct, setBikRatePct] = useState(EV_BIK_SCHEDULE["2026/27"]);
  const [taxBand, setTaxBand] = useState<0.2 | 0.4 | 0.45>(0.4);
  const [employerNicRatePct, setEmployerNicRatePct] = useState(15);
  const [employeeCount, setEmployeeCount] = useState(25);
  const [grossMonthlyLeaseGbp, setGrossMonthlyLeaseGbp] = useState(540);
  const [salarySacrificeActive, setSalarySacrificeActive] = useState(true);

  const [embedOpen, setEmbedOpen] = useState(defaultOpenEmbed);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  useEffect(() => {
    setEmbedOpen(defaultOpenEmbed);
  }, [defaultOpenEmbed]);

  const handleTaxYearChange = (year: BikInput["taxYear"]) => {
    setTaxYear(year);
    setBikRatePct(EV_BIK_SCHEDULE[year]);
  };

  const projection = useMemo(
    () =>
      calculateBikProjection({
        p11dValueGbp,
        taxYear,
        bikRatePct,
        taxBand,
        employerNicRatePct,
        employeeCount,
        grossMonthlyLeaseGbp,
        salarySacrificeActive,
      }),
    [
      p11dValueGbp,
      taxYear,
      bikRatePct,
      taxBand,
      employerNicRatePct,
      employeeCount,
      grossMonthlyLeaseGbp,
      salarySacrificeActive,
    ]
  );

  const fmtGbp = (n: number, decimals = 0) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    }).format(n);

  const embedSnippet = `<iframe
  src="https://gridmiles.co.uk/embed/bik?p11d=${p11dValueGbp}&taxYear=${encodeURIComponent(taxYear)}"
  width="100%"
  height="540"
  style="border:0;border-radius:16px;"
  loading="lazy"
  title="GridMiles UK EV BiK Calculator"
></iframe>`;

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedSnippet);
      setCopiedEmbed(true);
      setTimeout(() => setCopiedEmbed(false), 1800);
    } catch {
      setCopiedEmbed(false);
    }
  };

  const exportBikCsv = () => {
    const headers = [
      "Tax Year",
      "BiK Rate (%)",
      "Taxable Value (GBP)",
      "Annual Employee Tax (GBP)",
      "Monthly Employee Tax (GBP)",
      "Annual Employer Class 1A NIC (GBP)",
      `Total Fleet Class 1A NIC (${employeeCount} drivers)`,
    ];
    const lines = projection.schedule.map((row) =>
      [
        row.taxYear,
        row.ratePct,
        row.taxableValueGbp.toFixed(0),
        row.annualEmployeeTaxGbp.toFixed(0),
        row.monthlyEmployeeTaxGbp.toFixed(2),
        row.annualEmployerNicGbp.toFixed(0),
        row.totalFleetEmployerNicGbp.toFixed(0),
      ].join(",")
    );
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gridmiles-bik-schedule-${p11dValueGbp}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium uppercase tracking-wider text-slate-400">
            Vehicle examples:
          </span>
          {VEHICLE_PRESETS.map((v) => (
            <button
              key={v.label}
              type="button"
              onClick={() => setP11dValueGbp(v.p11d)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                p11dValueGbp === v.p11d
                  ? "border-teal-400 bg-teal-400/15 text-teal-200"
                  : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportBikCsv}
          className="rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-100 transition hover:border-teal-400/50 hover:text-teal-200"
        >
          Export 5-Year CSV
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
              HR &amp; Payroll Inputs
            </h2>
            <span className="font-mono text-xs text-slate-400">UK EV BiK</span>
          </div>

          <label className="block text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300">Vehicle P11D value</span>
              <strong className="font-mono text-xs text-white">{fmtGbp(p11dValueGbp)}</strong>
            </div>
            <input
              type="range"
              min={20000}
              max={100000}
              step={500}
              value={p11dValueGbp}
              onChange={(e) => setP11dValueGbp(Number(e.target.value))}
              className="mt-2 w-full accent-teal-400"
            />
          </label>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-400">Tax year</label>
              <select
                value={taxYear}
                onChange={(e) => handleTaxYearChange(e.target.value as BikInput["taxYear"])}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
              >
                {(Object.keys(EV_BIK_SCHEDULE) as BikInput["taxYear"][]).map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} ({EV_BIK_SCHEDULE[yr]}% EV)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-400">
                Employee tax band
              </label>
              <select
                value={taxBand}
                onChange={(e) => setTaxBand(Number(e.target.value) as 0.2 | 0.4 | 0.45)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
              >
                <option value={0.2}>20% Basic rate</option>
                <option value={0.4}>40% Higher rate</option>
                <option value={0.45}>45% Additional rate</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-400">
                BiK rate override (%)
              </label>
              <input
                type="number"
                step={1}
                min={0}
                max={37}
                value={bikRatePct}
                onChange={(e) => setBikRatePct(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-400">
                Class 1A NIC (%)
              </label>
              <input
                type="number"
                step={0.1}
                min={0}
                max={25}
                value={employerNicRatePct}
                onChange={(e) => setEmployerNicRatePct(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>

          <label className="block text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300">Eligible employees</span>
              <strong className="font-mono text-xs text-white">{employeeCount} drivers</strong>
            </div>
            <input
              type="range"
              min={1}
              max={500}
              step={1}
              value={employeeCount}
              onChange={(e) => setEmployeeCount(Number(e.target.value))}
              className="mt-2 w-full accent-teal-400"
            />
          </label>

          <div className="space-y-3 border-t border-slate-800 pt-4">
            <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-200">
              <span>Include Salary-Sacrifice cashflow illustration</span>
              <input
                type="checkbox"
                checked={salarySacrificeActive}
                onChange={(e) => setSalarySacrificeActive(e.target.checked)}
                className="h-4 w-4 rounded accent-teal-400"
              />
            </label>

            {salarySacrificeActive && (
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-slate-400">
                  Gross monthly lease + maintenance (£)
                </label>
                <input
                  type="number"
                  step={10}
                  min={100}
                  max={2500}
                  value={grossMonthlyLeaseGbp}
                  onChange={(e) => setGrossMonthlyLeaseGbp(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Outputs */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-teal-400/50 bg-teal-500/10 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-300">
                Monthly BiK / Driver ({taxYear})
              </p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {fmtGbp(projection.activeRow.monthlyEmployeeTaxGbp, 2)}
              </p>
              <p className="mt-1.5 text-xs text-slate-300">
                {fmtGbp(projection.activeRow.annualEmployeeTaxGbp)} / yr at {taxBand * 100}% band
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Employer Class 1A NIC / yr
              </p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {fmtGbp(projection.activeRow.annualEmployerNicGbp)}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {fmtGbp(projection.activeRow.totalFleetEmployerNicGbp)} total ({employeeCount}{" "}
                drivers)
              </p>
            </div>

            {salarySacrificeActive && (
              <>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Est. Net Monthly Sacrifice Cost
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {fmtGbp(projection.netMonthlySacrificeCostGbp, 2)}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    vs. {fmtGbp(grossMonthlyLeaseGbp)} gross lease
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Employer Net Monthly NIC Saving
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-teal-300">
                    {fmtGbp(projection.employerMonthlyNicSavingGbp, 2)}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {fmtGbp(projection.employerMonthlyNicSavingGbp * 12 * employeeCount)} / yr fleet
                    wide
                  </p>
                </div>
              </>
            )}
          </div>

          {/* 5-Year Schedule Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/65">
            <div className="border-b border-slate-800 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-white">
                5-Year HMRC EV BiK Projection
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Tax Year</th>
                    <th className="px-4 py-3 font-medium">Rate</th>
                    <th className="px-4 py-3 font-medium">Taxable Value</th>
                    <th className="px-4 py-3 font-medium">Driver / mo</th>
                    <th className="px-4 py-3 font-medium">Employer NIC / yr</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {projection.schedule.map((row) => {
                    const isActive = row.taxYear === taxYear;
                    return (
                      <tr
                        key={row.taxYear}
                        className={isActive ? "bg-teal-500/10 text-white" : "text-slate-300"}
                      >
                        <td className="px-4 py-3 font-medium">{row.taxYear}</td>
                        <td className="px-4 py-3 font-mono">{row.ratePct}%</td>
                        <td className="px-4 py-3 font-mono">{fmtGbp(row.taxableValueGbp)}</td>
                        <td className="px-4 py-3 font-mono">
                          {fmtGbp(row.monthlyEmployeeTaxGbp, 2)}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {fmtGbp(row.annualEmployerNicGbp)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t border-slate-800/80 px-5 py-3 text-[11px] text-slate-400">
              Illustrative HR/payroll projection based on published UK EV BiK rates and 15% Class
              1A NIC. Embeddable via iframe or JSON API for fleet portals and salary-sacrifice
              providers.
            </p>
          </div>

          {/* White-Label Embed Snippet */}
          <details
            open={embedOpen}
            onToggle={(e) => setEmbedOpen(e.currentTarget.open)}
            className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
          >
            <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-teal-300 hover:text-teal-200">
              White-Label Embed Snippet (Preview)
            </summary>
            <p className="mt-2 text-xs text-slate-400">
              Drop the GridMiles BiK calculator directly into HR portals, salary-sacrifice flows,
              or dealership pages:
            </p>
            <div className="relative mt-3">
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 pr-20 font-mono text-[11px] leading-5 text-slate-200">
                {embedSnippet}
              </pre>
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="absolute right-2.5 top-2.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-teal-400/50 hover:text-teal-200"
              >
                {copiedEmbed ? "Copied" : "Copy"}
              </button>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
