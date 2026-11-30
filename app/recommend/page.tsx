"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { vehicles } from "@/app/data";
import SiteFooter from "../components/layouts/SiteFooter";

export default function RecommendPage() {
  const [vehicleType, setVehicleType] = useState("Any");

  const [mainUse, setMainUse] = useState(
    "Long Distance Travel"
  );

  const [annualMileage, setAnnualMileage] =
    useState(12000);

  const [towing, setTowing] = useState(false);

  const recommendations = useMemo(() => {
const scored = vehicles.map((vehicle) => {
  let score = 0;

  const range = vehicle.rangeReal ?? 0;
  const efficiency = vehicle.efficiency ?? 0;

  // Base metrics

  score += range / 5;

  score += efficiency * 15;

  // Vehicle type preference

  if (
    vehicleType === "Any" ||
    vehicle.bodyType === vehicleType
  ) {
    score += 75;
  }

  // Usage weighting

  if (mainUse === "Daily Commute") {
    score += efficiency * 25;
  }

  if (mainUse === "Family Car") {
    if (vehicle.bodyType === "SUV") {
      score += 100;
    }
  }

  if (mainUse === "Long Distance Travel") {
    score += range / 2;
  }

  if (mainUse === "Company Car") {
    score += efficiency * 20;
  }

  if (mainUse === "Towing Caravan") {
    score += vehicle.towLimit ? 250 : 0;
  }

  // Towing bonus

  if (towing) {
    score += vehicle.towLimit ? 200 : 0;
  }

  // High mileage bonus

  if (annualMileage > 15000) {
    score += efficiency * 10;
  }

  return {
    vehicle,
    score,
  };
});

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [
    vehicleType,
    mainUse,
    annualMileage,
    towing,
  ]);

  const winner = recommendations[0];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-12">

        <Link
          href="/compare"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
        >
          ← Back to Compare
        </Link>

        <h1 className="mb-2 text-4xl font-bold">
          What EV Should I Buy?
        </h1>

        <p className="mb-10 text-slate-400">
          Tell us what matters and we'll recommend
          the EVs most likely to suit your lifestyle.
        </p>

        {/* Questions */}

        <div className="mb-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Vehicle Type
              </label>

              <select
                value={vehicleType}
                onChange={(e) =>
                  setVehicleType(e.target.value)
                }
                className="w-full rounded-lg bg-slate-800 p-3"
              >
                <option>Any</option>
                <option>SUV</option>
                <option>Saloon</option>
                <option>Hatchback</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Main Use
              </label>

              <select
                value={mainUse}
                onChange={(e) =>
                  setMainUse(e.target.value)
                }
                className="w-full rounded-lg bg-slate-800 p-3"
              >
                <option>Daily Commute</option>
                <option>Family Car</option>
                <option>Long Distance Travel</option>
                <option>Company Car</option>
                <option>Towing Caravan</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Annual Mileage
              </label>

              <input
                type="number"
                value={annualMileage}
                onChange={(e) =>
                  setAnnualMileage(
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg bg-slate-800 p-3"
              />
            </div>

            <div className="flex items-end">

              <label className="flex items-center gap-3">

                <input
                  type="checkbox"
                  checked={towing}
                  onChange={(e) =>
                    setTowing(e.target.checked)
                  }
                />

                Caravan / Trailer Towing
              </label>

            </div>

          </div>

        </div>

        {/* Winner */}

        <div className="mb-8 rounded-2xl border border-green-500 bg-green-500/10 p-8">

          <div className="mb-2 text-green-400">
            🏆 Best Match
          </div>

          <h2 className="mb-4 text-4xl font-bold">
            {winner.vehicle.make}{" "}
{winner.vehicle.model}{" "}
{winner.vehicle.variant}
          </h2>
<Link
  href={`/vehicles/${winner.vehicle.slug}?source=recommend`}
  className="inline-flex mt-4 text-cyan-400 hover:text-cyan-300"
>
  View Vehicle Profile →
</Link>
          <p className="mb-8 max-w-3xl text-slate-300">
            Based on your answers, this vehicle offers
            the strongest combination of efficiency,
            range and practicality.
          </p>

          <div className="grid gap-4 md:grid-cols-4">

            <div className="rounded-xl bg-slate-900 p-4">
              <div className="text-sm text-slate-400">
                Range
              </div>

              <div className="text-xl font-bold">
                {winner.vehicle.rangeReal ?? 0} mi
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4">
              <div className="text-sm text-slate-400">
                Battery
              </div>

              <div className="text-xl font-bold">
                {winner.vehicle.batterySize} kWh
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4">
              <div className="text-sm text-slate-400">
                Efficiency
              </div>

              <div className="text-xl font-bold">
                {winner.vehicle.efficiency} mi/kWh
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4">
              <div className="text-sm text-slate-400">
                Type
              </div>

              <div className="text-xl font-bold">
                {winner.vehicle.bodyType}
              </div>
            </div>

          </div>

          <div className="mt-8 rounded-xl bg-slate-900 p-6">

            <h3 className="mb-3 text-lg font-semibold">
              Why We Picked It
            </h3>

            <ul className="space-y-2 text-slate-300">
              <li>✅ Excellent driving range</li>
              <li>✅ Strong efficiency rating</li>
              <li>✅ Suitable for long-distance travel</li>
              <li>✅ Competitive charging costs</li>
              {towing && (
                <li>
                  ✅ Good choice for towing journeys
                </li>
              )}
            </ul>

          </div>

        </div>

        {/* Alternatives */}

        <div className="mb-8">

          <h2 className="mb-6 text-2xl font-bold">
            Other Vehicles To Consider
          </h2>

          <div className="grid gap-6 md:grid-cols-2">

            {recommendations.slice(1).map((item) => (
              <div
                key={item.vehicle.slug}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <h3 className="mb-2 text-2xl font-bold">
                  {item.vehicle.make}{" "}
{item.vehicle.model}{" "}
{item.vehicle.variant}

                </h3>

                <div className="space-y-2 text-slate-400">

                  <p>
                    Range: {item.vehicle.rangeReal ?? 0} miles
                  </p>

                  <p>
                    Efficiency:{" "}
                    {item.vehicle.efficiency}
                    {" "}mi/kWh
                  </p>

                  <p>
                    Type: {item.vehicle.bodyType}
                  </p>

                </div>
<Link
  href={`/vehicles/${item.vehicle.slug}?source=recommend`}
  className="mt-4 inline-block text-cyan-400 hover:text-cyan-300"
>
  View Vehicle →
</Link>
              </div>
            ))}

          </div>

        </div>

        {/* Next Step */}

        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-8 text-center">

          <h2 className="mb-3 text-2xl font-bold">
            Want To Compare EVs Side By Side?
          </h2>

          <p className="mb-6 text-slate-300">
            Use the comparison tool to explore
            running costs, range and towing
            performance in more detail.
          </p>

          <Link
            href="/compare"
            className="inline-block rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black transition hover:bg-cyan-400"
          >
            Compare EVs
          </Link>

        </div>
<SiteFooter />
      </div>
    </main>
  );
}