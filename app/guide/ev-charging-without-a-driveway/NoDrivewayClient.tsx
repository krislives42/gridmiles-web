"use client";

import { useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

type SetupType = "all" | "gully" | "renter_flat" | "public";

const FAQ_ITEMS = [
  {
    question: "Do I still need planning permission for a pavement cable channel?",
    answer:
      "In England, new permitted development rights introduced on 21 October 2026 mean you no longer need a separate planning application to install a wall-mounted charger and a council-authorised cross-pavement channel (outside conservation areas and listed buildings). You still need permission from your local highways authority before anything is cut into the pavement.",
  },
  {
    question: "Can I just run a cable across the pavement under a rubber mat?",
    answer:
      "No. Temporary surface cable covers and mats do not qualify for the £500 OZEV on-street parking grant and are not permitted by most UK councils due to trip-hazard liability.",
  },
  {
    question: "Does a pavement gully guarantee me the parking space outside my house?",
    answer:
      "No. Installing a cross-pavement channel gives you a safe way to run a cable when you are parked outside your home, but it does not reserve or grant exclusive rights to the public on-street bay.",
  },
  {
    question: "How much can I get from the UK EV Chargepoint Grant in 2026?",
    answer:
      "Both the On-Street Parking Grant (for cross-pavement solutions) and the Renters & Flat Owners Grant cover 75% of the cost to buy and install a chargepoint socket, up to £500. Funding is currently confirmed until 31 March 2027.",
  },
];

export default function NoDrivewayClient() {
  const [selectedSetup, setSelectedSetup] = useState<SetupType>("all");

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
            UK EV OWNERSHIP GUIDE
          </div>
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">
            EV Home Charging Without a Driveway (UK Guide)
          </h1>
          <p className="max-w-3xl text-lg text-slate-400">
            Around 40% of UK households don&apos;t have private off-street
            parking. Here is how to legally charge from home using a
            cross-pavement gully, claim up to £500 off installation, and navigate
            the updated October 2026 planning rules.
          </p>
        </div>

        {/* Key 2026 Snapshot Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
              OZEV Grant
            </div>
            <div className="mt-1 text-3xl font-bold text-emerald-400">
              Up to £500
            </div>
            <div className="mt-1 text-xs text-slate-300">
              75% off charger + install (runs to 31 Mar 2027)
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
              New Rules (England)
            </div>
            <div className="mt-1 text-3xl font-bold text-cyan-400">
              21 Oct 2026
            </div>
            <div className="mt-1 text-xs text-slate-300">
              Permitted development covers channels &amp; chargers
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-purple-300">
              Potential Saving
            </div>
            <div className="mt-1 text-3xl font-bold text-purple-400">
              ~£300+/yr
            </div>
            <div className="mt-1 text-xs text-slate-300">
              vs. relying solely on public rapid chargers
            </div>
          </div>
        </div>

        {/* Interactive Setup Filter */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-white">
              Your 3 Options for Charging Without a Driveway
            </h2>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
              {[
                { id: "all", label: "All Options" },
                { id: "gully", label: "On-Street Gully" },
                { id: "renter_flat", label: "Renter / Flat" },
                { id: "public", label: "Public Only" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedSetup(tab.id as SetupType)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    selectedSetup === tab.id
                      ? "bg-cyan-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {(selectedSetup === "all" || selectedSetup === "gully") && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-2 text-2xl">🛤️</div>
                <h3 className="mb-2 text-lg font-bold text-white">
                  1. Cross-Pavement Gully
                </h3>
                <p className="text-sm text-slate-400">
                  A recessed, permanent channel cut flush into the pavement so
                  your cable sits safely below foot level. Eligible for up to{" "}
                  <strong className="text-emerald-400">£500 off</strong> your
                  charger via OZEV where council-approved.
                </p>
              </div>
            )}

            {(selectedSetup === "all" || selectedSetup === "renter_flat") && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-2 text-2xl">🏢</div>
                <h3 className="mb-2 text-lg font-bold text-white">
                  2. Flats &amp; Renters Grant
                </h3>
                <p className="text-sm text-slate-400">
                  If you rent or own a flat with a dedicated off-street bay
                  (even without a house driveway), you can claim{" "}
                  <strong className="text-emerald-400">
                    75% off up to £500
                  </strong>{" "}
                  with landlord or managing agent permission.
                </p>
              </div>
            )}

            {(selectedSetup === "all" || selectedSetup === "public") && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-2 text-2xl">⚡</div>
                <h3 className="mb-2 text-lg font-bold text-white">
                  3. Public / Off-Peak Strategy
                </h3>
                <p className="text-sm text-slate-400">
                  If your council doesn&apos;t yet allow gullies, combine
                  supermarket chargers, lamppost chargers, or Tesla Supercharger
                  open-access off-peak pricing to keep pence-per-mile down.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Section 1: What Changed on 21 October 2026 */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <h2 className="mb-3 text-2xl font-bold text-white">
            What Changed on 21 October 2026?
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-slate-300">
            Previously, homeowners in England without a driveway often had to
            juggle three separate approvals: planning permission, local highways
            consent, and street-works licensing. From{" "}
            <strong className="text-white">21 October 2026</strong>, updated
            permitted development rights in England allow a wall-mounted charger
            (Class D), upstand (Class E), and an authorised under-pavement cable
            channel (Class F) to be installed without a full planning
            application.
          </p>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              •{" "}
              <strong className="text-white">
                Highways consent is still required:
              </strong>{" "}
              You cannot dig up the public pavement yourself—your council&apos;s
              highways authority must approve and authorise the channel.
            </li>
            <li>
              • <strong className="text-white">Exclusions apply:</strong>{" "}
              Conservation areas, scheduled monuments, and listed building
              curtilages still require planning permission.
            </li>
            <li>
              •{" "}
              <strong className="text-white">
                Wall-mounted height &amp; depth:
              </strong>{" "}
              Outlets must be no higher than 1.6m, protrude no more than 0.2m if
              directly on the highway edge, and leave at least 1.5m of clear
              footway.
            </li>
          </ul>
        </section>

        {/* Section 3: How to Apply for the £500 Grant */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <h2 className="mb-4 text-2xl font-bold text-white">
            How to Claim the £500 On-Street Chargepoint Grant
          </h2>
          <ol className="list-decimal space-y-3 pl-5 text-sm text-slate-300">
            <li>
              <strong className="text-white">
                Check your council&apos;s gully policy:
              </strong>{" "}
              Ask your local highways authority whether they run a
              cross-pavement charging scheme and which channel system they
              authorise.
            </li>
            <li>
              <strong className="text-white">
                Get written highways &amp; landlord consent:
              </strong>{" "}
              If you rent or live in a shared ownership property, get written
              permission from your landlord or housing association first.
            </li>
            <li>
              <strong className="text-white">
                Get a quote from an OZEV-authorised installer:
              </strong>{" "}
              Do <em>not</em> have the charger installed before approval—the
              grant cannot be backdated.
            </li>
            <li>
              <strong className="text-white">Apply online via GOV.UK:</strong>{" "}
              Once approved, your installer fits the charger and deducts up to
              £500 directly from your invoice.
            </li>
          </ol>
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

        {/* CTA to Cost Calculator & Tariff Guide */}
        <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-white">
                See the £500 grant impact on your real running costs
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Open our Cost of Ownership Calculator, select{" "}
                <strong className="text-white">
                  &ldquo;I don&apos;t have a home charger yet&rdquo;
                </strong>
                , and tick the £500 EV Chargepoint Grant box to see your exact
                payback time.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/calculator"
                className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-cyan-400"
              >
                Open Cost Calculator →
              </Link>
              <Link
                href="/guide/ev-tariffs"
                className="rounded-xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-sm font-medium text-white transition hover:border-cyan-500"
              >
                Compare EV Tariffs
              </Link>
            </div>
          </div>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
