"use client";

import { useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

const BIK_SCHEDULE = [
  { year: "2026/27", label: "Current", ev: 4, phev: 10, petrol: 33 },
  { year: "2027/28", label: "", ev: 5, phev: 11, petrol: 34 },
  { year: "2028/29", label: "", ev: 7, phev: 18, petrol: 36 },
  { year: "2029/30", label: "", ev: 9, phev: 19, petrol: 37 },
  { year: "2030/31", label: "Oct 2026 Budget", ev: 10, phev: 20, petrol: 38 },
];

const TAX_BANDS = [
  { label: "Basic (20%)", rate: 0.2 },
  { label: "Higher (40%)", rate: 0.4 },
  { label: "Additional (45%)", rate: 0.45 },
];

const FAQ_ITEMS = [
  {
    question: "How is electric car Benefit-in-Kind (BiK) tax calculated?",
    answer:
      "Multiply the car's P11D value (list price including VAT, delivery and factory options, excluding first-year VED and registration fee) by the BiK percentage for that tax year, then multiply by your marginal Income Tax rate (20%, 40% or 45% in England, Wales & NI; Scottish bands apply in Scotland).",
  },
  {
    question: "What are the confirmed EV BiK rates up to 2030/31?",
    answer:
      "HM Treasury has published zero-emission BiK rates through to 2031: 4% in 2026/27, 5% in 2027/28, 7% in 2028/29, 9% in 2029/30, and 10% in 2030/31 (announced in the Autumn Budget on 28 October 2026).",
  },
  {
    question: "How much can I save with EV salary sacrifice?",
    answer:
      "Because your lease deduction comes out of your gross salary before Income Tax and National Insurance, most UK employees save 20–50% compared to a personal lease—typically 20–30% for basic-rate taxpayers and 40–50% for higher-rate taxpayers.",
  },
  {
    question: "What happens to plug-in hybrid (PHEV) BiK rates in April 2028?",
    answer:
      "From April 2028, the standard BiK rate for PHEVs emitting 1–50g/km CO₂ jumps to a flat 18% regardless of electric-only range, rising to 19% in 2029/30 and 20% in 2030/31.",
  },
];

export default function BikGuideClient() {
  const [p11d, setP11d] = useState(45000);
  const [taxRate, setTaxRate] = useState(0.4);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const currentEvMonthly = Math.round((p11d * 0.04 * taxRate) / 12);
  const year2030EvMonthly = Math.round((p11d * 0.1 * taxRate) / 12);
  const currentPetrolMonthly = Math.round((p11d * 0.33 * taxRate) / 12);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl space-y-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        {/* Header */}
        <div>
          <Link
            href="/guide"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
          >
            ← Back to Guides
          </Link>

          <div className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">
            UK COMPANY CAR TAX GUIDE
          </div>
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">
            Electric Car BiK Rates &amp; Salary Sacrifice Guide (2026–2031)
          </h1>
          <p className="max-w-3xl text-lg text-slate-400">
            Zero-emission company cars remain by far the most tax-efficient way
            to run a new vehicle in the UK. Here is the full HM Treasury rate
            schedule through 2030/31, updated for the 28 October 2026 Budget.
          </p>
        </div>

        {/* Interactive Quick Estimator */}
        <section className="rounded-2xl border border-cyan-500/25 bg-slate-900 p-6 sm:p-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">
                Quick BiK Tax Estimator
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Adjust P11D value and tax band to preview your 5-year monthly
                company car tax.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {TAX_BANDS.map((band) => (
                <button
                  key={band.rate}
                  type="button"
                  onClick={() => setTaxRate(band.rate)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    taxRate === band.rate
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-300">Vehicle P11D List Price</span>
              <span className="font-semibold text-white">
                £{p11d.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={25000}
              max={90000}
              step={1000}
              value={p11d}
              onChange={(e) => setP11d(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div className="text-xs text-emerald-300">
                2026/27 EV (4% BiK)
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                £{currentEvMonthly}/mo
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4">
              <div className="text-xs text-cyan-300">
                2030/31 EV (10% BiK)
              </div>
              <div className="mt-1 text-2xl font-bold text-cyan-400">
                £{year2030EvMonthly}/mo
              </div>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
              <div className="text-xs text-slate-400">
                2026/27 Petrol (33% BiK)
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-200">
                £{currentPetrolMonthly}/mo
              </div>
            </div>
          </div>
        </section>

        {/* Full 5-Year Schedule Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 px-6 py-5">
            <h2 className="text-xl font-bold text-white">
              UK Company Car BiK Rates: 2026/27 to 2030/31
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Monthly tax shown for a £{p11d.toLocaleString()} car at your{" "}
              {Math.round(taxRate * 100)}% tax rate.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-6 py-3.5 font-medium">Tax Year</th>
                  <th className="px-6 py-3.5 font-medium">EV (0g/km)</th>
                  <th className="px-6 py-3.5 font-medium">Typical PHEV*</th>
                  <th className="px-6 py-3.5 font-medium">Petrol (~135g/km)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {BIK_SCHEDULE.map((row) => {
                  const evMo = Math.round((p11d * (row.ev / 100) * taxRate) / 12);
                  const phevMo = Math.round(
                    (p11d * (row.phev / 100) * taxRate) / 12
                  );
                  const petrolMo = Math.round(
                    (p11d * (row.petrol / 100) * taxRate) / 12
                  );

                  return (
                    <tr key={row.year} className="hover:bg-slate-800/40">
                      <td className="px-6 py-4 font-semibold text-white">
                        {row.year}
                        {row.label && (
                          <span className="ml-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                            {row.label}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-semibold text-emerald-400">
                        {row.ev}% (£{evMo}/mo)
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {row.phev}% (£{phevMo}/mo)
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {row.petrol}% (£{petrolMo}/mo)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-800 bg-slate-950/40 px-6 py-3 text-xs text-slate-500">
            *Typical PHEV assumes 40–69 miles electric range in 2026/27–2027/28,
            moving to the flat 18% (2028/29), 19% (2029/30) and 20% (2030/31)
            band. Scottish taxpayers use Scottish Income Tax bands.
          </div>
        </section>

        {/* How Salary Sacrifice Works */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <h2 className="mb-3 text-2xl font-bold text-white">
            How EV Salary Sacrifice Works
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-slate-300">
            Under an EV salary sacrifice (salary exchange) scheme, you agree to
            give up a portion of your gross pre-tax salary in exchange for a
            fully maintained electric vehicle. Because the cost is deducted
            before Income Tax and employee National Insurance, higher-rate (40%)
            taxpayers routinely save 40–50% versus funding the same car from
            take-home pay—even after paying the low 4%–10% BiK rate.
          </p>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              • <strong className="text-white">All-inclusive peace of mind:</strong>{" "}
              Most UK schemes bundle insurance, servicing, tyres, and breakdown
              cover into one monthly gross deduction.
            </li>
            <li>
              • <strong className="text-white">Formula:</strong>{" "}
              <code>P11D Value × BiK % × Income Tax Rate ÷ 12</code>.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold text-white">
            Common Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <div
                key={item.question}
                className="rounded-xl border border-slate-800 bg-slate-950 p-5"
              >
                <h3 className="text-sm font-semibold text-cyan-400">
                  {item.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-white">
                Compare exact BiK costs on any EV in our database
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Use our dedicated Company Car BiK Calculator to model specific
                makes, models, and personal lease alternatives.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/company-car-bik"
                className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-cyan-400"
              >
                Open BiK Calculator →
              </Link>
              <Link
                href="/calculator"
                className="rounded-xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-sm font-medium text-white transition hover:border-cyan-500"
              >
                Cost Calculator
              </Link>
            </div>
          </div>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
