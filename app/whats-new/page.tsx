import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import Link from "next/link";

export default function WhatsNewPage() {
  return (
    <>
      <SiteLayout>
        <div className="mx-auto max-w-4xl">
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

            <h1 className="mb-4 text-5xl font-bold">What&apos;s New</h1>

            <p className="max-w-2xl text-slate-400">
              GridMiles is evolving quickly. Here&apos;s a look at the latest
              improvements, tools and features added to help UK drivers make
              better EV ownership decisions.
            </p>
          </div>

          <div className="space-y-8">
            <section className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                DECEMBER 2026 — MAJOR UPDATE
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                Dual-Mode Cost Calculator, Live UK Tariffs, Home Chargers &amp;
                £500 OZEV Grant
              </h2>

              <p className="mb-4 text-slate-300">
                We&apos;ve rebuilt the GridMiles Cost of Ownership Calculator
                around the two questions UK drivers ask most: &ldquo;What will
                an EV actually cost me to run?&rdquo; and &ldquo;Should I stay
                on my renewal tariff or switch?&rdquo;
              </p>

              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <div className="text-2xl font-bold text-cyan-400">
                      2 Modes
                    </div>
                    <div className="text-sm text-slate-400">
                      Explore vs. Renewal
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-cyan-400">Live</div>
                    <div className="text-sm text-slate-400">
                      UK Tariff Database
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-cyan-400">£500</div>
                    <div className="text-sm text-slate-400">
                      OZEV Grant Support
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-cyan-400">
                      Member
                    </div>
                    <div className="text-sm text-slate-400">
                      Tesla Supercharger Rates
                    </div>
                  </div>
                </div>
              </div>

              <ul className="mb-4 space-y-2 text-slate-300">
                <li>
                  • Added two dedicated calculator modes:{" "}
                  <strong className="text-white">
                    Buying / Exploring an EV
                  </strong>{" "}
                  (petrol comparison, charger install &amp; grant) and{" "}
                  <strong className="text-white">
                    Tariff Renewal / Existing EV
                  </strong>{" "}
                  (paste your renewal quote to see Stay vs. Switch)
                </li>
                <li>
                  • Moved all UK EV tariffs and home charger install pricing
                  into a live database for faster, more accurate rate updates
                </li>
                <li>
                  • Added amortised 7kW home charger installation modelling with
                  compatible charger suggestions tied to your chosen tariff and
                  a payback estimate vs. public rapid charging
                </li>
                <li>
                  • Added support for the{" "}
                  <strong className="text-white">
                    UK £500 EV Chargepoint Grant
                  </strong>{" "}
                  (75% off up to £500 for renters, shared ownership, flat owners
                  &amp; on-street cross-pavement gullies)
                </li>
                <li>
                  • Added an optional toggle to include{" "}
                  <strong className="text-white">
                    non-EV household electricity &amp; standing charges
                  </strong>{" "}
                  so low overnight rates don&apos;t hide expensive daytime rates
                </li>
                <li>
                  • Added automatic{" "}
                  <strong className="text-white">
                    Tesla Supercharger member pricing
                  </strong>{" "}
                  detection whenever you select a Tesla model
                </li>
                <li>
                  • Launched dedicated running cost pages for every EV and every
                  UK tariff, plus a new Running Costs FAQ
                </li>
                <li>
                  • Brought the Cost of Ownership Calculator to the forefront on
                  the GridMiles homepage
                </li>
              </ul>

              <p className="text-slate-400">
                All tariff and charger rankings remain strictly cost-driven—we
                never boost suppliers for commissions.
              </p>

              <div className="mt-6 flex flex-wrap gap-6">
                <Link
                  href="/calculator"
                  className="inline-flex font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Open the Cost Calculator →
                </Link>
                <Link
                  href="/feedback"
                  className="inline-flex text-slate-300 hover:text-white"
                >
                  Spot a missing tariff? Let us know →
                </Link>
              </div>
            </section>

            <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8">
              <div className="mb-3 text-sm font-semibold text-emerald-400">
                DECEMBER 2026
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                Route &amp; Caravan Towing Estimator, UK Rapid Networks &amp;
                Live Share Cards
              </h2>

              <p className="mb-4 text-slate-300">
                GridMiles now includes a dedicated UK EV Route &amp; Towing
                Estimator alongside upgraded side-by-side journey modelling,
                real UK rapid charger network pricing, scenario-specific
                community efficiency data, and dynamic social share cards for
                every vehicle.
              </p>

              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <div className="text-2xl font-bold text-emerald-400">
                      New
                    </div>
                    <div className="text-sm text-slate-400">
                      Route &amp; Tow Planner
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-emerald-400">
                      5 Tiers
                    </div>
                    <div className="text-sm text-slate-400">
                      UK Rapid Networks
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-emerald-400">
                      IQR
                    </div>
                    <div className="text-sm text-slate-400">
                      Outlier-Filtered Logs
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-emerald-400">
                      Live
                    </div>
                    <div className="text-sm text-slate-400">
                      Social Share Cards
                    </div>
                  </div>
                </div>
              </div>

              <ul className="mb-4 space-y-2 text-slate-300">
                <li>
                  • Launched the dedicated{" "}
                  <Link
                    href="/route-estimator"
                    className="text-emerald-300 underline hover:text-emerald-200"
                  >
                    EV Route &amp; Caravan Towing Estimator
                  </Link>{" "}
                  with shareable URL deep-linking
                </li>
                <li>
                  • Added load &amp; aerodynamic presets for Solo Driving, Roof
                  Box / Bikes, Utility Trailers, and Touring Caravans with
                  adjustable laden weight (300–2,500 kg)
                </li>
                <li>
                  • Added UK weather impact modelling (Mild &amp; Dry, Wet
                  &amp; Windy, Cold / Winter) and departure/arrival buffer
                  controls
                </li>
                <li>
                  • Added UK rapid charging network pricing tiers (Tesla
                  Supercharger Open-to-All, Sainsbury&apos;s Smart Charge,
                  Gridserve, InstaVolt / Osprey, and Custom p/kWh)
                </li>
                <li>
                  • Added automatic UK braked towing limit alerts and
                  non-homologated vehicle warnings
                </li>
                <li>
                  • Upgraded the Compare EVs tool with the dual-vehicle Route
                  &amp; Charging Breakdown engine
                </li>
                <li>
                  • Added scenario and weather breakdowns to community
                  efficiency logs with automatic outlier filtering and instant
                  post-trip logging
                </li>
                <li>
                  • Added automated dynamic social share cards for every vehicle
                  profile displaying live community efficiency, range, DC
                  charging speed, and tow limits
                </li>
              </ul>

              <p className="text-slate-400">
                Whether you&apos;re planning a 200-mile family holiday towing a
                1,450 kg tourer or comparing rapid charging costs across UK
                motorway networks, GridMiles now models real-world trips using
                verified owner data.
              </p>

              <div className="mt-6 flex flex-wrap gap-6">
                <Link
                  href="/route-estimator"
                  className="inline-flex font-medium text-emerald-400 hover:text-emerald-300"
                >
                  Try the Route &amp; Tow Estimator →
                </Link>
                <Link
                  href="/feedback"
                  className="inline-flex text-slate-300 hover:text-white"
                >
                  Help shape the next update →
                </Link>
              </div>
            </section>

            <section className="rounded-2xl border border-green-500/25 bg-green-500/10 p-8">
              <div className="mb-3 text-sm font-semibold text-green-400">
                DECEMBER 2026
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                113 Vehicles, 29 Manufacturers &amp; Smarter EV Planning
              </h2>

              <p className="mb-4 text-slate-300">
                GridMiles has reached a major milestone with 113 electric
                vehicles across 29 manufacturers, while introducing smarter
                journey analysis, more personalised recommendations and
                community-powered efficiency data.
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
                      Journey Analysis
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-green-400">
                      Smart
                    </div>
                    <div className="text-sm text-slate-400">
                      Recommendations
                    </div>
                  </div>
                </div>
              </div>

              <ul className="mb-4 space-y-2 text-slate-300">
                <li>
                  • Expanded the vehicle database to 113 EVs across 29
                  manufacturers
                </li>
                <li>
                  • Added support for XPENG, Smart, Genesis, Lexus, Nissan,
                  Subaru, Omoda and more
                </li>
                <li>
                  • Added manufacturer and model selection to the EV Calculator
                </li>
                <li>
                  • Added custom efficiency inputs for real-world range and cost
                  calculations
                </li>
                <li>• Introduced anonymous community efficiency sharing</li>
                <li>
                  • Created the first GridMiles community efficiency dataset
                </li>
                <li>
                  • Added journey distance analysis to the EV comparison tool
                </li>
                <li>• Added arrival battery reserve planning</li>
                <li>• Added caravan and trailer towing scenarios</li>
                <li>
                  • Added charging stop calculations and energy usage estimates
                </li>
                <li>• Introduced Journey Winner scoring and draw support</li>
                <li>
                  • Added budget filtering and smarter vehicle matching to the
                  recommendation engine
                </li>
                <li>
                  • Added dynamic recommendation explanations based on vehicle
                  strengths and user requirements
                </li>
                <li>
                  • Improved consistency across Vehicle Hub, Calculator, Compare
                  and Recommend tools
                </li>
              </ul>

              <p className="text-slate-400">
                GridMiles is evolving beyond a simple EV calculator into an EV
                ownership platform. Drivers can now research over 100 electric
                vehicles, compare real-world journeys, explore towing
                scenarios, receive personalised recommendations and contribute
                community efficiency data to help shape future ownership
                insights.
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
                Vehicle Hub Launch &amp; Major Database Expansion
              </h2>

              <p className="mb-4 text-slate-300">
                Today marks one of the biggest GridMiles updates so far. The new
                Vehicle Hub is now live, providing a central place to browse,
                search and filter the growing electric vehicle database.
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
                    <div className="text-2xl font-bold text-cyan-400">
                      Search
                    </div>
                    <div className="text-sm text-slate-400">
                      Filtering &amp; Discovery
                    </div>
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
                <li>
                  • Added result sorting by price, range, towing, charging speed
                  and efficiency
                </li>
                <li>• Added sitemap support for all vehicle pages</li>
              </ul>

              <p className="text-slate-400">
                GridMiles can now help answer practical questions such as:
                &quot;Which EVs can tow 1500kg+, offer over 300 miles of
                real-world range and cost less than £65,000?&quot;.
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
                The recommendation engine has been upgraded to consider vehicle
                type, driving habits, annual mileage and towing requirements.
              </p>

              <p className="text-slate-400">
                Rather than simply showing the most popular EVs, GridMiles now
                attempts to match vehicles to real-world ownership
                requirements.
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
                The comparison tool now uses the same central vehicle database
                as the rest of GridMiles.
              </p>

              <p className="text-slate-400">
                Compare battery sizes, efficiency, running costs, long-distance
                journeys, towing scenarios and real world range using a single
                source of EV data.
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
                Added support for additional UK EV electricity tariffs
                including smart charging information, off-peak charging windows
                and supplier details.
              </p>

              <p className="text-slate-400">
                This helps provide more realistic charging cost estimates and
                allows drivers to identify suitable EV-specific tariffs more
                easily.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                COMING SOON
              </div>

              <h2 className="mb-4 text-3xl font-bold">What&apos;s Next?</h2>

              <ul className="space-y-3 text-slate-300">
                <li>
                  • Automated live tariff syncing as UK energy suppliers open
                  public APIs
                </li>
                <li>
                  • Additional vehicle coverage and new 2026/2027 UK EV releases
                </li>
                <li>
                  • Vehicle confidence scoring based on community log sample
                  depth
                </li>
                <li>
                  • Expanded towing specs including noseweight, payload and
                  gross train weight (GTW)
                </li>
                <li>
                  • Long-term ownership planning, salary sacrifice &amp; battery
                  degradation insights
                </li>
              </ul>
            </section>
          </div>
        </div>
        <SiteFooter />
      </SiteLayout>
    </>
  );
}
