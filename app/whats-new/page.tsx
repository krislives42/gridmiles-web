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

<section className="rounded-2xl border border-green-500/25 bg-green-500/10 p-8">
  <div className="mb-3 text-sm font-semibold text-green-400">
    DECEMBER 2026
  </div>

  <h2 className="mb-4 text-3xl font-bold">
    113 Vehicles, 29 Manufacturers & Community Efficiency Data
  </h2>

  <p className="mb-4 text-slate-300">
    GridMiles has reached a major milestone with over 100 electric
    vehicles now available across 29 manufacturers. The EV Calculator
    has also received one of its biggest upgrades so far, making vehicle
    selection faster while introducing support for community-submitted
    efficiency data.
  </p>

  <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
    <div className="grid gap-4 md:grid-cols-4">
      <div>
        <div className="text-2xl font-bold text-green-400">113</div>
        <div className="text-sm text-slate-400">Vehicles</div>
      </div>

      <div>
        <div className="text-2xl font-bold text-green-400">29</div>
        <div className="text-sm text-slate-400">Manufacturers</div>
      </div>

      <div>
        <div className="text-2xl font-bold text-green-400">New</div>
        <div className="text-sm text-slate-400">
          Manufacturer Selection
        </div>
      </div>

      <div>
        <div className="text-2xl font-bold text-green-400">
          Community
        </div>
        <div className="text-sm text-slate-400">
          Efficiency Dataset
        </div>
      </div>
    </div>
  </div>

  <ul className="mb-4 space-y-2 text-slate-300">
    <li>
      • Expanded the vehicle database to 113 EVs across 29 manufacturers
    </li>
    <li>
      • Added manufacturer and model selection to the EV Calculator
    </li>
    <li>
      • Added custom efficiency inputs for real-world range and cost calculations
    </li>
    <li>
      • Introduced anonymous community efficiency sharing
    </li>
    <li>
      • Created the first GridMiles real-world efficiency dataset
    </li>
    <li>
      • Added support for XPENG, Smart, Genesis, Lexus, Nissan, Subaru, Omoda and more
    </li>
    <li>
      • Improved calculator layout and input experience
    </li>
    <li>
      • Standardised controls and vehicle selection across the platform
    </li>
  </ul>

  <p className="text-slate-400">
    This update marks the beginning of GridMiles community-powered
    ownership data. Drivers can now contribute real-world efficiency
    figures directly from the calculator, helping build future EV
    insights beyond manufacturer specifications.
  </p>

  <div className="mt-6">
    <Link
      href="/feedback"
      className="inline-flex text-green-400 hover:text-green-300"
    >
      Help shape the next update →
    </Link>
  </div>
</section>

            <section className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-8">
  <div className="mb-3 text-sm font-semibold text-cyan-400">
    NOVEMBER 2026
  </div>

  <h2 className="mb-4 text-3xl font-bold">
    Vehicle Hub Launch & Major Database Expansion
  </h2>

  <p className="mb-4 text-slate-300">
    Today marks one of the biggest GridMiles updates so far.
    The new Vehicle Hub is now live, providing a central place
    to browse, search and filter the growing electric vehicle database.
  </p>

  <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
    <div className="grid gap-4 md:grid-cols-4">
      <div>
        <div className="text-2xl font-bold text-cyan-400">63</div>
        <div className="text-sm text-slate-400">Vehicles</div>
      </div>

      <div>
        <div className="text-2xl font-bold text-cyan-400">15</div>
        <div className="text-sm text-slate-400">Manufacturers</div>
      </div>

      <div>
        <div className="text-2xl font-bold text-cyan-400">Search</div>
        <div className="text-sm text-slate-400">Filtering & Discovery</div>
      </div>

      <div>
        <div className="text-2xl font-bold text-cyan-400">New</div>
        <div className="text-sm text-slate-400">Vehicle Hub</div>
      </div>
    </div>
  </div>

  <ul className="mb-4 space-y-2 text-slate-300">
    <li>• Introduced the new Vehicle Hub</li>
    <li>• Expanded the vehicle database to 63 EVs</li>
    <li>• Added support for 15 manufacturers</li>
    <li>• Added manufacturer filtering</li>
    <li>• Added body type filtering</li>
    <li>• Added real-world range filtering</li>
    <li>• Added towing capacity filtering</li>
    <li>• Added a dynamic maximum-budget slider</li>
    <li>• Added result sorting by price, range, towing, charging speed and efficiency</li>
    <li>• Added sitemap support for all vehicle pages</li>
  </ul>

  <p className="text-slate-400">
    GridMiles can now help answer practical questions such as:
    "Which EVs can tow 1500kg+, offer over 300 miles of real-world
    range and cost less than £65,000?".
  </p>
  <div className="mt-6">
  <Link
    href="/feedback"
    className="inline-flex text-cyan-400 hover:text-cyan-300"
  >
    Suggest a feature or leave feedback →
  </Link>
</div>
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
  <li>• Additional vehicle coverage and manufacturer expansion</li>
  <li>• Enhanced recommendation engine scoring</li>
  <li>• Best-for guides and EV rankings</li>
  <li>• More charging tariff coverage and analysis</li>
  <li>• Expanded towing and caravan ownership content</li>
  <li>• Additional ownership and running-cost insights</li>
</ul>
            </section>
          </div>
        </div>
        <SiteFooter />
      </SiteLayout>

      
    </>
  );
}