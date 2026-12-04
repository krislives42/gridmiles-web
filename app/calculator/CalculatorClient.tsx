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
            <section className="rounded-2xl border border-cyan-500/40 bg-cyan-500/10 p-8">
              <div className="mb-3 text-sm font-semibold text-cyan-400">
                DECEMBER 2026 — LATEST RELEASE
              </div>

              <h2 className="mb-4 text-3xl font-bold">
                GOV.UK Electric Car Grant, Company Car BiK Calculator, True
                10–80% Charging Curves &amp; V2L / Heat Pump Specs
              </h2>

              <p className="mb-4 text-slate-300">
                GridMiles now models the GOV.UK Electric Car Grant, official
                2026/27–2029/30 HMRC Benefit-in-Kind &amp; Salary Sacrifice tax,
                real-world 10–80% DC rapid charging curves, standard heat pumps,
                Vehicle-to-Load (V2L) off-grid power, and Thatcham Vehicle Risk
                Ratings across the entire platform.
              </p>

              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <div className="text-2xl font-bold text-cyan-400">
                      UK Grant
                    </div>
                    <div className="text-sm text-slate-400">
                      Band 1 &amp; 2 Pricing
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-cyan-400">
                      4%–9%
                    </div>
                    <div className="text-sm text-slate-400">
                      HMRC BiK &amp; Sal-Sac
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-cyan-400">
                      10–80%
                    </div>
                    <div className="text-sm text-slate-400">
                      Real Charge Curves
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-bold text-cyan-400">
                      V2L &amp; HP
                    </div>
                    <div className="text-sm text-slate-400">
                      Towing &amp; Winter Specs
                    </div>
                  </div>
                </div>
              </div>

              <ul className="mb-4 space-y-2 text-slate-300">
                <li>
                  • Launched the{" "}
                  <Link
                    href="/company-car-bik"
                    className="text-cyan-300 underline hover:text-cyan-200"
                  >
                    UK EV Company Car &amp; Salary Sacrifice BiK Calculator
                  </Link>{" "}
                  with England/Wales/NI and Scottish tax bands, £5,000 capital
                  contribution rules, and 2026/27 (4%) to 2029/30 (9%) HMRC
                  forecasts
                </li>
                <li>
                  • Integrated GOV.UK Electric Car Grant Band 1 (£3,750) and
                  Band 2 (£1,500) discounts across the Vehicle Hub, Vehicle
                  Profiles, Compare EVs, Cost Calculator, and Recommendation
                  Wizard
                </li>
                <li>
                  • Upgraded the Route &amp; Towing Estimator and{" "}
                  <Link
                    href="/guide/fastest-charging-electric-cars"
                    className="text-cyan-300 underline hover:text-cyan-200"
                  >
                    Fastest Charging EVs Guide
                  </Link>{" "}
                  to calculate rapid charge dwell times and 15-minute miles
                  added from true 10–80% charging curves rather than peak kW
                  alone
                </li>
                <li>
                  • Added Vehicle-to-Load (V2L) off-grid power filtering and
                  campsite callouts to the{" "}
                  <Link
                    href="/guide/best-electric-cars-for-towing"
                    className="text-cyan-300 underline hover:text-cyan-200"
                  >
                    Best Electric Cars for Towing Guide
                  </Link>
                  , Route Estimator, and Recommendation Wizard
                </li>
                <li>
                  • Added standard-fit Heat Pump tracking with winter range
                  retention adjustments in cold-weather route modelling
                </li>
                <li>
                  • Added Thatcham Vehicle Risk Ratings (VRR 1–99) alongside
                  traditional UK Insurance Groups (1–50) across vehicle pages,
                  comparisons, and running cost baselines
                </li>
              </ul>

              <p className="text-slate-400">
                From checking whether a new EV qualifies for the GOV.UK grant
                or modelling your exact net take-home pay on a salary sacrifice
                scheme, to planning off-grid caravan trips with V2L, GridMiles
                now covers the full UK ownership picture.
              </p>

              <div className="mt-6 flex flex-wrap gap-6">
                <Link
                  href="/company-car-bik"
                  className="inline-flex font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Try the Company Car BiK Calculator →
                </Link>
                <Link
                  href="/recommend"
                  className="inline-flex text-slate-300 hover:text-white"
                >
                  Find Your Ideal EV →
                </Link>
              </div>
            </section>

            <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8">
              <div className="mb-3 text-sm font-semibold text-emerald-400">
                DECEMBER 2026 — MAJOR UPDATE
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
                  with interactive UK postcode routing, live rapid charger map
                  pins, and shareable URL deep-linking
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
                113+ Vehicles, 29 Manufacturers &amp; Smarter EV Planning
              </h2>

              <p className="mb-4 text-slate-300">
                GridMiles has passed 113 electric vehicles across 29
                manufacturers, while introducing smarter journey analysis, more
                personalised recommendations and community-powered efficiency
                data.
              </p>

              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <div className="text-2xl font-bold text-green-400">113+</div>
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
                  • Expanded the vehicle database to 113+ EVs across 29
                  manufacturers including 2026/2027 UK releases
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
                  • Expanded towing specs including noseweight (S-value),
                  payload and gross train weight (GTW)
                </li>
                <li>
                  • Vehicle confidence scoring based on community log sample
                  depth
                </li>
                <li>
                  • Multi-stop route planning and caravan-friendly drive-through
                  charger filtering
                </li>
                <li>
                  • Total Cost of Ownership (TCO) modelling including VED road
                  tax, depreciation, and insurance estimates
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
