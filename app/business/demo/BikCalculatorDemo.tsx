"use client";

import { useEffect, useMemo, useState } from "react";

import {
  calculateBikProjection,
  EV_BIK_SCHEDULE,
  type BikInput,
} from "@/app/lib/business/bik";

const VEHICLE_PRESETS = [
  { label: "Tesla Model Y Long Range", p11d: 51990 },
  { label: "BYD Seal Design", p11d: 45695 },
  { label: "Kia EV6 GT-Line", p11d: 49245 },
  { label: "BMW i4 eDrive40", p11d: 57890 },
];

const ACCENT_OPTIONS = [
  { name: "GridMiles Teal", hex: "#2dd4bf" },
  { name: "Slate Cobalt", hex: "#38bdf8" },
  { name: "Broker Gold", hex: "#f59e0b" },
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
  const [leaseTermYears, setLeaseTermYears] = useState<2 | 3 | 4>(3);
  const [grossMonthlyLeaseGbp, setGrossMonthlyLeaseGbp] = useState(540);
  const [salarySacrificeActive, setSalarySacrificeActive] = useState(true);

  const [embedOpen, setEmbedOpen] = useState(defaultOpenEmbed);
  const [embedAccent, setEmbedAccent] = useState(ACCENT_OPTIONS[0].hex);
  const [embedHideSacrifice, setEmbedHideSacrifice] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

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

  const termMetrics = useMemo(() => {
    const startIdx = Math.max(
      0,
      projection.schedule.findIndex((r) => r.taxYear === taxYear)
    );
    const slice = projection.schedule.slice(startIdx, startIdx + leaseTermYears);
    const cumulativeEmployeeTax = slice.reduce((acc, r) => acc + r.annualEmployeeTaxGbp, 0);
    const cumulativeEmployerNic = slice.reduce((acc, r) => acc + r.annualEmployerNicGbp, 0);
    const firstRate = slice[0]?.ratePct ?? bikRatePct;
    const lastRate = slice[slice.length - 1]?.ratePct ?? bikRatePct;
    const maxRate = Math.max(...projection.schedule.map((r) => r.ratePct), 1);

    return {
      slice,
      cumulativeEmployeeTax,
      cumulativeEmployerNic,
      rateDriftPct: Number((lastRate - firstRate).toFixed(1)),
      maxRate,
    };
  }, [projection.schedule, taxYear, leaseTermYears, bikRatePct]);

  const activePresetLabel =
    VEHICLE_PRESETS.find((v) => v.p11d === p11dValueGbp)?.label ?? "Custom EV";

  const embedSnippet = `<iframe
  src="https://gridmiles.co.uk/embed/bik?p11d=${p11dValueGbp}&taxYear=${encodeURIComponent(taxYear)}&term=${leaseTermYears * 12}&accent=${encodeURIComponent(embedAccent)}&sacrifice=${embedHideSacrifice ? "0" : "1"}"
  width="100%"
  height="580"
  style="border:0;border-radius:20px;background:#020617;"
  loading="lazy"
  title="GridMiles UK EV BiK & Lease Calculator"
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

  const handleCopyQuote = async () => {
    const lines = [
      `GridMiles EV BiK & Lease Summary (${activePresetLabel})`,
      `P11D: ${fmtGbp(p11dValueGbp)} · Band: ${taxBand * 100}% · Term: ${leaseTermYears * 12}m (from ${taxYear})`,
      `Driver BiK (${taxYear}): ${fmtGbp(projection.activeRow.monthlyEmployeeTaxGbp, 2)}/mo (${fmtGbp(projection.activeRow.annualEmployeeTaxGbp)}/yr)`,
      `${leaseTermYears}-yr cumulative driver BiK: ${fmtGbp(termMetrics.cumulativeEmployeeTax)}`,
      `Employer Class 1A NIC (${taxYear}): ${fmtGbp(projection.activeRow.annualEmployerNicGbp)}/yr/driver (${fmtGbp(projection.activeRow.totalFleetEmployerNicGbp)} fleet)`,
      ...(salarySacrificeActive
        ? [
            `Est. net salary-sacrifice cost: ${fmtGbp(projection.netMonthlySacrificeCostGbp, 2)}/mo (gross ${fmtGbp(grossMonthlyLeaseGbp)}/mo)`,
          ]
        : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 1800);
    } catch {
      setCopiedQuote(false);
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
    <div className="space-y-6 tabular-nums">
      {/* Desk Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
            Presets
          </span>
          {VEHICLE_PRESETS.map((v) => {
            const active = p11dValueGbp === v.p11d;
            return (
              <button
                key={v.label}
                type="button"
                onClick={() => setP11dValueGbp(v.p11d)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-teal-400/70 bg-teal-400/15 text-teal-200 shadow-sm shadow-teal-500/10"
                    : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-0.5 text-xs">
            {([2, 3, 4] as const).map((yrs) => (
              <button
                key={yrs}
                type="button"
                onClick={() => setLeaseTermYears(yrs)}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  leaseTermYears === yrs
                    ? "bg-white text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {yrs * 12}m
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyQuote}
            className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-teal-400/50 hover:text-teal-200"
          >
            {copiedQuote ? "Quote copied" : "Copy quote card"}
          </button>

          <button
            type="button"
            onClick={exportBikCsv}
            className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-teal-400/50 hover:text-teal-200"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Rail */}
        <div className="space-y-5 rounded-3xl border border-slate-800/90 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 shadow-2xl shadow-black/30 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal-300">
                Broker &amp; Payroll Desk
              </p>
              <h2 className="mt-0.5 text-base font-semibold text-white">Lease &amp; BiK Inputs</h2>
            </div>
            <span className="rounded-full border border-slate-700/80 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              HMRC · Class 1A
            </span>
          </div>

          <label className="block text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300">P11D value</span>
              <strong className="font-mono text-sm text-white">{fmtGbp(p11dValueGbp)}</strong>
            </div>
            <input
              type="range"
              min={20000}
              max={100000}
              step={500}
              value={p11dValueGbp}
              onChange={(e) => setP11dValueGbp(Number(e.target.value))}
              className="mt-2.5 w-full accent-teal-400"
            />
          </label>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-400">Start tax year</label>
              <select
                value={taxYear}
                onChange={(e) => handleTaxYearChange(e.target.value as BikInput["taxYear"])}
                className="w-full rounded-xl border border-slate-700/90 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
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
                Driver tax band
              </label>
              <select
                value={taxBand}
                onChange={(e) => setTaxBand(Number(e.target.value) as 0.2 | 0.4 | 0.45)}
                className="w-full rounded-xl border border-slate-700/90 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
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
                className="w-full rounded-xl border border-slate-700/90 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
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
                className="w-full rounded-xl border border-slate-700/90 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>

          <label className="block text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300">Fleet / scheme size</span>
              <strong className="font-mono text-xs text-white">{employeeCount} drivers</strong>
            </div>
            <input
              type="range"
              min={1}
              max={500}
              step={1}
              value={employeeCount}
              onChange={(e) => setEmployeeCount(Number(e.target.value))}
              className="mt-2.5 w-full accent-teal-400"
            />
          </label>

          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-slate-200">
              <span>Salary-sacrifice cashflow illustration</span>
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
                  Gross monthly lease + SMR (£)
                </label>
                <input
                  type="number"
                  step={10}
                  min={100}
                  max={2500}
                  value={grossMonthlyLeaseGbp}
                  onChange={(e) => setGrossMonthlyLeaseGbp(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700/90 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Outputs & Ledger */}
        <div className="space-y-6 lg:col-span-7">
          {/* Hero KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-3xl border border-teal-400/40 bg-gradient-to-br from-teal-500/15 via-slate-900/90 to-slate-950 p-6 shadow-xl shadow-teal-950/30">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-300">
                  Driver BiK ({taxYear})
                </p>
                <span className="rounded-md bg-teal-400/15 px-2 py-0.5 font-mono text-[11px] text-teal-200">
                  {bikRatePct}% rate
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
                {fmtGbp(projection.activeRow.monthlyEmployeeTaxGbp, 2)}
                <span className="ml-1 text-sm font-normal text-slate-400">/ mo</span>
              </p>
              <p className="mt-2 text-xs text-slate-300">
                {fmtGbp(projection.activeRow.annualEmployeeTaxGbp)} / yr ·{" "}
                {fmtGbp(termMetrics.cumulativeEmployeeTax)} over {leaseTermYears * 12}m
              </p>
            </div>

            <div className="rounded-3xl border border-slate-800/90 bg-slate-900/75 p-6">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Employer Class 1A NIC
                </p>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                    termMetrics.rateDriftPct > 0
                      ? "bg-amber-500/15 text-amber-300"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {termMetrics.rateDriftPct > 0 ? `+${termMetrics.rateDriftPct}% drift` : "Flat"}
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
                {fmtGbp(projection.activeRow.annualEmployerNicGbp)}
                <span className="ml-1 text-sm font-normal text-slate-400">/ yr</span>
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {fmtGbp(projection.activeRow.totalFleetEmployerNicGbp)} fleet ({employeeCount}{" "}
                drivers)
              </p>
            </div>

            {salarySacrificeActive && (
              <>
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                    Net Sacrifice Illustration
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {fmtGbp(projection.netMonthlySacrificeCostGbp, 2)}
                    <span className="ml-1 text-xs font-normal text-slate-400">/ mo</span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Gross lease: {fmtGbp(grossMonthlyLeaseGbp)}/mo
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                    Employer NIC Saving
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-teal-300">
                    {fmtGbp(projection.employerMonthlyNicSavingGbp, 2)}
                    <span className="ml-1 text-xs font-normal text-slate-400">/ mo</span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {fmtGbp(projection.employerMonthlyNicSavingGbp * 12 * employeeCount)} / yr fleet
                  </p>
                </div>
              </>
            )}
          </div>

          {/* 5-Year HMRC Schedule + Visual Rate Ladder */}
          <div className="overflow-hidden rounded-3xl border border-slate-800/90 bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-6 py-4">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Multi-Year HMRC EV BiK Curve
                </h3>
                <p className="text-xs text-slate-400">
                  Highlighted window: {leaseTermYears * 12}-month lease horizon from {taxYear}
                </p>
              </div>
              <span className="font-mono text-[11px] text-teal-300">
                {activePresetLabel}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/70 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Year</th>
                    <th className="px-4 py-3 font-medium">Rate &amp; Curve</th>
                    <th className="px-4 py-3 font-medium">Taxable</th>
                    <th className="px-4 py-3 font-medium">Driver / mo</th>
                    <th className="px-5 py-3 font-medium text-right">Employer NIC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {projection.schedule.map((row, idx) => {
                    const startIdx = Math.max(
                      0,
                      projection.schedule.findIndex((r) => r.taxYear === taxYear)
                    );
                    const inTerm = idx >= startIdx && idx < startIdx + leaseTermYears;
                    const isActive = row.taxYear === taxYear;
                    const widthPct = Math.min(100, Math.round((row.ratePct / termMetrics.maxRate) * 100));

                    return (
                      <tr
                        key={row.taxYear}
                        className={
                          isActive
                            ? "bg-teal-500/12 text-white"
                            : inTerm
                              ? "bg-slate-800/35 text-slate-100"
                              : "text-slate-400"
                        }
                      >
                        <td className="px-5 py-3.5 font-medium">
                          <span className="inline-flex items-center gap-2">
                            {row.taxYear}
                            {isActive && (
                              <span className="rounded bg-teal-400/20 px-1.5 py-0.5 font-mono text-[10px] text-teal-200">
                                Active
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-9 font-mono text-white">{row.ratePct}%</span>
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-teal-400"
                                style={{ width: `${widthPct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono">{fmtGbp(row.taxableValueGbp)}</td>
                        <td className="px-4 py-3.5 font-mono text-white">
                          {fmtGbp(row.monthlyEmployeeTaxGbp, 2)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono">
                          {fmtGbp(row.annualEmployerNicGbp)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="border-t border-slate-800/80 px-6 py-3 text-[11px] text-slate-400">
              Illustrative HR/payroll projection based on published UK EV BiK rates and{" "}
              {employerNicRatePct}% Class 1A NIC. Confirm final contract figures with your funder.
            </p>
          </div>

          {/* White-Label Embed Studio */}
          <details
            open={embedOpen}
            onToggle={(e) => setEmbedOpen(e.currentTarget.open)}
            className="rounded-3xl border border-slate-800/90 bg-slate-950/75 p-6"
          >
            <summary className="cursor-pointer font-mono text-xs font-semibold uppercase tracking-[0.16em] text-teal-300 hover:text-teal-200">
              White-Label Broker Embed Studio
            </summary>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-slate-400">Accent:</span>
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.hex}
                    type="button"
                    onClick={() => setEmbedAccent(opt.hex)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition ${
                      embedAccent === opt.hex
                        ? "border-white/70 bg-slate-900 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: opt.hex }}
                    />
                    {opt.name}
                  </button>
                ))}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
                <input
                  type="checkbox"
                  checked={embedHideSacrifice}
                  onChange={(e) => setEmbedHideSacrifice(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-teal-400"
                />
                Hide salary-sacrifice toggle
              </label>
            </div>

            <div className="relative mt-4">
              <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 pr-24 font-mono text-[11px] leading-5 text-slate-200">
                {embedSnippet}
              </pre>
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="absolute right-3 top-3 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-200 transition hover:border-teal-400/50 hover:text-teal-200"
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
