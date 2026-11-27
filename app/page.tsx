import Link from "next/link";

export default function Home() {


  return (
    <main className="min-h-screen bg-slate-950 text-white">
      
      <div className="mx-auto max-w-6xl px-6 py-16">
<div className="mb-6 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4 text-sm text-cyan-200">
  🚀 Early Access: GridMiles is currently in active development. We're collecting feedback from UK EV drivers to help shape the platform.
</div>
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
            Discover what your EV is really costing you and find the cheapest
            way to charge, drive and save.
          </p>
<Link
  href="/calculator"
  className="inline-block rounded-xl bg-cyan-500 px-8 py-4 font-semibold text-black transition hover:bg-cyan-400"
>
  Check My EV Costs
</Link>
<p className="mt-4 max-w-2xl text-sm text-slate-500">  </p>
<div className="mt-6 inline-flex items-center rounded-full border border-cyan-500/20 bg-cyan-500/10 px-5 py-3 text-sm font-medium text-cyan-200">
  🇬🇧 Built for UK EV drivers. No affiliate bias. Just the cheapest charging options.
</div>

        </div>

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
              We assess tariffs, charging habits and efficiency.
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
              Get tailored recommendations and annual savings.
            </p>
          </div>

        </div>

      </div>
    </main>
  );
}