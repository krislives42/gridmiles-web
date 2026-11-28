import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-16">

        {/* Early Access Banner */}
        <div className="mb-6 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4 text-sm text-cyan-200">
          🚀 Early Access: GridMiles is currently in active development.
          We're collecting feedback from UK EV drivers to help shape the platform.
        </div>

        {/* Hero */}
        <div className="mb-16">

          <div className="mb-4 text-sm font-semibold tracking-widest text-cyan-400">
            GRIDMILES
          </div>

          <h1 className="mb-6 text-5xl font-bold leading-tight md:text-7xl">
            Stop Guessing.
            <br />
            Start Saving.
          </h1>

          <p className="mb-8 max-w-2xl text-xl text-slate-400">
            Compare EVs, calculate charging costs and discover the cheapest
            way to drive electric. Built specifically for UK drivers using
            real tariffs and real-world data.
          </p>

          <div className="flex flex-wrap gap-4">

            <Link
              href="/calculator"
              className="inline-block rounded-xl bg-cyan-500 px-8 py-4 font-semibold text-black transition hover:bg-cyan-400"
            >
              Check My EV Costs
            </Link>

            <Link
              href="/compare"
              className="inline-block rounded-xl border border-slate-700 px-8 py-4 font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-400"
            >
              Compare EVs
            </Link>

          </div>

          <div className="mt-6 inline-flex items-center rounded-full border border-cyan-500/20 bg-cyan-500/10 px-5 py-3 text-sm font-medium text-cyan-200">
            🇬🇧 Built for UK EV drivers. No affiliate bias. Just the cheapest charging options.
          </div>

        </div>

        {/* Stats */}
        <div className="mb-16 grid gap-4 md:grid-cols-3">

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-4xl font-bold text-green-400">
              £273
            </div>

            <div className="mt-2 text-slate-400">
              Example Annual Saving
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-4xl font-bold text-cyan-400">
              12,000
            </div>

            <div className="mt-2 text-slate-400">
              Annual Miles
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-4xl font-bold text-cyan-400">
              6.5p
            </div>

            <div className="mt-2 text-slate-400">
              Best Night Rate
            </div>
          </div>

        </div>

        {/* Trust Section */}
        <div className="mb-16 rounded-2xl border border-slate-800 bg-slate-900 p-8">

          <div className="mb-8 text-center">

            <h2 className="mb-3 text-3xl font-bold">
              Why Trust GridMiles?
            </h2>

            <p className="mx-auto max-w-3xl text-slate-400">
              Most EV websites make money when you click affiliate links.
              GridMiles is being built to help drivers make better decisions,
              not to push specific vehicles or suppliers.
            </p>

          </div>

          <div className="grid gap-8 md:grid-cols-3">

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                No Affiliate Bias
              </h3>

              <p className="text-slate-400">
                Recommendations are based on charging costs, efficiency and
                practicality, not referral commissions.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Built for the UK
              </h3>

              <p className="text-slate-400">
                UK electricity tariffs, UK charging habits and UK driving
                conditions are at the centre of every calculation.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Community Driven
              </h3>

              <p className="text-slate-400">
                Future range and journey insights will come directly from EV
                drivers sharing real-world results.
              </p>
            </div>

          </div>

        </div>

        {/* How It Works */}
        <div className="mb-16">

          <h2 className="mb-8 text-center text-3xl font-bold">
            How It Works
          </h2>

          <div className="grid gap-6 md:grid-cols-3">

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="mb-4 text-3xl text-cyan-400">
                1
              </div>

              <h2 className="mb-2 text-xl font-semibold">
                Tell Us About Your EV
              </h2>

              <p className="text-slate-400">
                Choose your vehicle and annual mileage.
              </p>

            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="mb-4 text-3xl text-cyan-400">
                2
              </div>

              <h2 className="mb-2 text-xl font-semibold">
                Compare Your Costs
              </h2>

              <p className="text-slate-400">
                We assess tariffs, charging habits and vehicle efficiency.
              </p>

            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="mb-4 text-3xl text-cyan-400">
                3
              </div>

              <h2 className="mb-2 text-xl font-semibold">
                See Your Savings
              </h2>

              <p className="text-slate-400">
                Discover the cheapest way to run your EV and how much you could save.
              </p>

            </div>

          </div>

        </div>

        {/* Coming Soon */}
        <div className="mb-16">

          <h2 className="mb-8 text-center text-3xl font-bold">
            Coming Soon
          </h2>

          <div className="grid gap-4 md:grid-cols-4">

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              🚗 EV Comparison Tools
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              🏕️ Caravan Range Planning
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              📍 EV Trip Planner
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              👥 Community Journey Data
            </div>

          </div>

        </div>

        {/* Final CTA */}
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-8 text-center">

          <h2 className="mb-3 text-3xl font-bold">
            Start Saving Today
          </h2>

          <p className="mb-6 text-slate-300">
            Discover how much your EV really costs to run and find cheaper charging options.
          </p>

          <Link
            href="/calculator"
            className="inline-block rounded-xl bg-cyan-500 px-8 py-4 font-semibold text-black transition hover:bg-cyan-400"
          >
            Open Calculator
          </Link>

        </div>

      </div>
    </main>
  );
}