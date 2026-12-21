import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import EnquiryStatusBanner from "@/app/business/EnquiryStatusBanner";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

export const metadata: Metadata = {
  title: "GridMiles Business | EV BiK, Fleet TCO & Towing Intelligence",
  description:
    "Multi-year UK HMRC EV BiK curves, tariff-blended fleet audits, white-label broker embeds, and caravan towing briefings for lease desks, dealers, and fleets.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/business",
  },
  openGraph: {
    title: "GridMiles Business | EV BiK, Fleet TCO & Towing Intelligence",
    description:
      "Give drivers and buyers multi-year HMRC BiK curves, tariff-aware charging splits, and realistic towing stop checks.",
    url: "https://www.gridmiles.co.uk/business",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GridMiles Business",
    description:
      "Empirical EV running costs, multi-year BiK schedules, and towing derates for UK brokers, dealers, and fleets.",
  },
};




const PILLARS = [
  {
    badge: "Brokers & HR",
    title: "Multi-Year BiK & Salary-Sacrifice Curves",
    body: "Show 24–48 month HMRC rate drift, Class 1A NIC, and net sacrifice illustrations drivers actually understand.",
    href: "/business/demo?tab=bik",
    cta: "Open BiK & embed desk",
  },
  {
    badge: "Dealers & Fitters",
    title: "Showroom Tow & Rapid-Stop Briefings",
    body: "Pull from the live vehicle DB, flag braked tow limits, and hand buyers realistic range and stop counts.",
    href: "/business/demo?tab=tow&preset=tow",
    cta: "Try showroom tow check",
  },
  {
    badge: "Fleets & Depots",
    title: "Tariff-Blended TCO & Charging Audits",
    body: "Model home overnight vs. rapid charging splits alongside ICE baselines—built for small-to-mid UK operators.",
    href: "/business/demo?tab=fleet&preset=fleet",
    cta: "Try fleet audit",
  },
];

const ANCHORS = [
  {
    name: "Fleet & Tow Audit",
    price: "Pilot scope",
    detail: "Tailored TCO, BiK curve, and towing derate pack for a live tender or forecourt.",
  },
  {
    name: "Partner Embed",
    price: "Usage-banded",
    detail: "Themeable iframe widget with lead capture for brokers, dealers, and HR portals.",
  },
  {
    name: "Custom Data / API",
    price: "Custom quote",
    detail: "Scheduled vehicle/tariff feeds, SLAs, and branded CSV/briefing exports.",
  },
];

const PILOT_DELIVERABLES = [
  "Custom vehicle & BiK comparison sheet",
  "Embeddable widget preview in your accent",
  "Direct feedback loop on edge cases",
];

export default function BusinessPage() {
  return (
    <SiteLayout variant="business">
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 left-1/3 -z-10 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-teal-500/12 blur-3xl"
        />

        {/* Split Hero + Broker Proof Card */}
        <section className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-400/10 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.18em] text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
              GridMiles Business
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              EV running-cost, BiK &amp; tow intelligence built for brokers and fleets.
            </h1>

            <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Give drivers and buyers multi-year HMRC BiK curves, tariff-aware charging splits, and
              realistic towing stop checks—without spreadsheets or bloated portals.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/business/demo?tab=bik"
                className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-teal-500/15 transition hover:bg-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-300/60"
              >
                Launch interactive demo
              </Link>
              <a
                href="#enquiry"
                className="inline-flex items-center justify-center rounded-xl px-3 py-3 text-sm font-medium text-slate-300 underline decoration-slate-600 underline-offset-4 transition hover:text-white hover:decoration-teal-300"
              >
                Request a pilot audit
              </a>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-slate-300">
              <span className="rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1">
                240+ UK EV specs
              </span>
              <span className="rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1">
                HMRC BiK curve
              </span>
              <span className="rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1">
                Real tow derates
              </span>
              <span className="rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1">
                Embed-ready
              </span>
            </div>
          </div>

          <aside className="rounded-3xl border border-slate-800/90 bg-gradient-to-b from-slate-900/95 to-slate-950/95 p-6 shadow-2xl shadow-black/35 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-300">
                Why brokers switch
              </span>
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                36–48m drift
              </span>
            </div>

            <dl className="mt-4 space-y-3.5 text-sm tabular-nums">
              <div className="flex items-baseline justify-between">
                <dt className="text-slate-400">2026/27 EV BiK baseline</dt>
                <dd className="font-mono font-semibold text-white">4%</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-slate-400">Employer Class 1A NIC</dt>
                <dd className="font-mono font-semibold text-white">15%</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-slate-400">Typical caravan range hit</dt>
                <dd className="font-mono font-semibold text-teal-300">~40–55%</dd>
              </div>
            </dl>

            <p className="mt-4 border-t border-slate-800/80 pt-3.5 text-xs leading-5 text-slate-400">
              Built for independent lease desks, salary-sacrifice schemes, and tow-bar specialists
              that need shareable quotes fast.
            </p>
          </aside>
        </section>

        {/* Value Pillars */}
        <section className="mt-14 grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <Link
              key={pillar.title}
              href={pillar.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/65 p-6 shadow-lg shadow-black/20 transition hover:border-teal-400/45 hover:bg-slate-900/90"
            >
              <div>
                <span className="inline-block rounded-md border border-teal-400/20 bg-teal-400/10 px-2.5 py-0.5 font-mono text-[11px] text-teal-300">
                  {pillar.badge}
                </span>
                <h2 className="mt-3.5 text-lg font-semibold text-white">{pillar.title}</h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-300/90">{pillar.body}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-teal-300 transition group-hover:translate-x-0.5 group-hover:text-teal-200">
                {pillar.cta} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </section>

        {/* Packaging Anchors */}
        <section className="mt-12 rounded-2xl border border-slate-800/90 bg-slate-950/60 p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-400">
                Packaging
              </p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                Pilot anchors, scoped to real usage
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              No rigid enterprise lock-in before your first audit.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {ANCHORS.map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">{item.name}</h3>
                  <span className="rounded-md border border-teal-400/25 bg-teal-400/10 px-2 py-0.5 font-mono text-xs text-teal-300">
                    {item.price}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-5 text-slate-300">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pilot Enquiry */}
        <section
          id="enquiry"
          className="mt-12 scroll-mt-24 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl shadow-black/25 sm:p-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Start a B2B pilot
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Tell us your fleet size, broker desk, or dealership use case and we&apos;ll send a
                tailored data brief. Replies within 1 business day.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs text-slate-300">
              {PILOT_DELIVERABLES.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5"
                >
                  ✓ {item}
                </li>
              ))}
            </ul>
          </div>

          <Suspense fallback={null}>
            <EnquiryStatusBanner />
          </Suspense>

          <BusinessEnquiryForm />
        </section>
      </div>

      <SiteFooter variant="business" />
    </SiteLayout>
  );
}

function BusinessEnquiryForm() {
  return (
    <form
      action="/api/business/enquiry"
      method="post"
      className="mt-6 grid gap-4 sm:grid-cols-2"
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="space-y-1.5">
        <label htmlFor="enquiry-name" className="block text-xs font-medium text-slate-300">
          Your name
        </label>
        <input
          id="enquiry-name"
          name="name"
          required
          placeholder="Alex Morgan"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="enquiry-email" className="block text-xs font-medium text-slate-300">
          Work email
        </label>
        <input
          id="enquiry-email"
          name="email"
          type="email"
          required
          placeholder="alex@company.co.uk"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="enquiry-company" className="block text-xs font-medium text-slate-300">
          Company / dealership
        </label>
        <input
          id="enquiry-company"
          name="company"
          required
          placeholder="Northgate Fleet & Tow"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="enquiry-usecase" className="block text-xs font-medium text-slate-300">
          Primary use case
        </label>
        <select
          id="enquiry-usecase"
          name="useCase"
          defaultValue="embed-widget"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        >
          <option value="embed-widget">White-Label Widget / Embed</option>
          <option value="fleet-tco">Fleet &amp; Salary Sacrifice TCO</option>
          <option value="caravan-tow">Caravan / Tow-Bar Dealership</option>
          <option value="api-data">Custom Data / API</option>
        </select>
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="enquiry-notes" className="block text-xs font-medium text-slate-300">
          Notes
        </label>
        <textarea
          id="enquiry-notes"
          name="notes"
          rows={3}
          placeholder="Lease book size, regions, towing profile, or specific questions..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        />
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-300/60"
        >
          Send enquiry
        </button>
      </div>
    </form>
  );
}
