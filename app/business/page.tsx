import Link from "next/link";
import { Suspense } from "react";

import EnquiryStatusBanner from "@/app/business/EnquiryStatusBanner";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

const PILLARS = [
  {
    tag: "01 / TCO & TAX",
    title: "Fleet & Salary-Sacrifice TCO Audits",
    body: "Model real-world home vs. rapid charging splits alongside current BiK bands—not WLTP brochure fantasy.",
    href: "/business/demo?tab=fleet&preset=fleet",
    cta: "Try fleet preset",
  },
  {
    tag: "02 / TOWING",
    title: "Caravan & Commercial Tow Briefings",
    body: "Built for dealerships, tow-bar installers, and utility fleets that need realistic range and charge-stop math.",
    href: "/business/demo?tab=tow&preset=tow",
    cta: "Try showroom tow check",
  },
  {
    tag: "03 / EMBEDS",
    title: "White-Label Embeds & API Feeds",
    body: "Drop GridMiles calculators into broker portals or partner pages without rebuilding your data layer.",
    href: "/business/demo?tab=bik",
    cta: "Preview BiK embed",
  },
];

const ANCHORS = [
  {
    name: "Fleet & Tow Audit",
    price: "Pilot scope",
    detail: "One-off TCO, BiK, and towing derate pack for fleets preparing a switch.",
  },
  {
    name: "Partner Embed",
    price: "Usage-banded",
    detail: "White-label widget for caravan dealers, tow-bar fitters, and lease sites.",
  },
  {
    name: "Custom Data / API",
    price: "Custom quote",
    detail: "Bespoke vehicle/tariff feeds, SLAs, and exportable audit workflows.",
  },
];

export default function BusinessPage() {
  return (
    <SiteLayout>
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl"
        />

        <section className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-400/10 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.18em] text-teal-300">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
            GridMiles Business
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            Empirical EV running costs for fleets, brokers, and tow specialists.
          </h1>

          <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Combine UK BiK tax modelling, tariff-aware charging splits, and towing derates in one
            auditable workflow.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/business/demo"
              className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-300/60"
            >
              Launch interactive demo
            </Link>
            <a
              href="#enquiry"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-800/80 focus:outline-none focus:ring-2 focus:ring-slate-400/40"
            >
              Request a pilot audit
            </a>
          </div>

          <p className="pt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
            240+ UK EV specs · Real-world towing derates · 2025–2030 HMRC BiK rates · Zero paywalls
          </p>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <Link
              key={pillar.title}
              href={pillar.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/65 p-6 shadow-lg shadow-black/20 transition hover:border-teal-400/40 hover:bg-slate-900/90"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-300/80">
                  {pillar.tag}
                </p>
                <h2 className="mt-3 text-lg font-semibold text-white">{pillar.title}</h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-300/90">{pillar.body}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-teal-300/90 transition group-hover:translate-x-0.5 group-hover:text-teal-200">
                {pillar.cta} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </section>

        <section className="mt-12 rounded-2xl border border-slate-800/90 bg-slate-950/60 p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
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
                  <span className="rounded-md border border-teal-400/25 bg-teal-400/10 px-2 py-0.5 text-xs font-medium text-teal-300">
                    {item.price}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-5 text-slate-300">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="enquiry"
          className="mt-12 scroll-mt-24 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl shadow-black/25 sm:p-8"
        >
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Start a B2B pilot</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Tell us your fleet size or dealership use case and we&apos;ll send a tailored data
              brief. Replies within 1 business day.
            </p>
          </div>

          <Suspense fallback={null}>
            <EnquiryStatusBanner />
          </Suspense>

          <BusinessEnquiryForm />
        </section>
      </div>

      <SiteFooter />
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
          defaultValue="fleet-tco"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        >
          <option value="fleet-tco">Fleet &amp; Salary Sacrifice TCO</option>
          <option value="caravan-tow">Caravan / Tow-Bar Dealership</option>
          <option value="embed-widget">White-Label Widget / Embed</option>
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
          placeholder="Fleet size, regions, towing profile, or specific questions..."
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
