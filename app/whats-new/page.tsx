import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import Link from "next/link";

export default function WhatsNewPage() {
  return (
    <>
      <SiteLayout>
        <div className="max-w-4xl mx-auto">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
          >
            ← Back to Home
          </Link>

          <div className="mb-12">
            <div className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">
              GRIDMILES
            </div>

            <h1 className="mb-4 text-5xl font-bold">
              What's New
            </h1>

            <p className="max-w-2xl text-slate-400">
              GridMiles is evolving quickly. Here's a look at the
              latest improvements, tools and features added to help
              UK drivers make better EV ownership decisions.
            </p>
          </div>

          <div className="space-y-8">
            <section className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                NOVEMBER 2026
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                Vehicle Profiles Launched
              </h2>

              <p className="mb-4 text-slate-300">
                Every supported EV now has its own dedicated
                vehicle page featuring real-world range,
                charging speeds, towing capacity, dimensions,
                performance figures and detailed specifications.
              </p>

              <p className="text-slate-400">
                Vehicle pages are also connected to similar
                vehicles, making it easier to research
                alternatives and explore the wider EV market.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                NOVEMBER 2026
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                Smarter EV Recommendations
              </h2>

              <p className="mb-4 text-slate-300">
                The recommendation engine has been upgraded to
                consider vehicle type, driving habits, annual
                mileage and towing requirements.
              </p>

              <p className="text-slate-400">
                Rather than simply showing the most popular EVs,
                GridMiles now attempts to match vehicles to
                real-world ownership requirements.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                NOVEMBER 2026
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                Expanded EV Comparison Tool
              </h2>

              <p className="mb-4 text-slate-300">
                The comparison tool now uses the same central
                vehicle database as the rest of GridMiles.
              </p>

              <p className="text-slate-400">
                Compare battery sizes, efficiency, running costs,
                long-distance journeys, towing scenarios and real
                world range using a single source of EV data.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                NOVEMBER 2026
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                More Charging Tariffs Added
              </h2>

              <p className="mb-4 text-slate-300">
                Added support for additional UK EV electricity
                tariffs including smart charging information,
                off-peak charging windows and supplier details.
              </p>

              <p className="text-slate-400">
                This helps provide more realistic charging cost
                estimates and allows drivers to identify suitable
                EV-specific tariffs more easily.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                COMING SOON
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                What's Next?
              </h2>

              <ul className="space-y-3 text-slate-300">
                <li>• Expanded vehicle database coverage</li>
                <li>• Additional manufacturer profiles</li>
                <li>• Improved vehicle recommendations</li>
                <li>• More detailed charging tariff analysis</li>
                <li>• Enhanced EV ownership insights</li>
              </ul>
            </section>
          </div>
        </div>
        <SiteFooter />
      </SiteLayout>

      
    </>
  );
}