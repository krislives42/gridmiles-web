import { TariffName, tariffs } from "../lib/tariffs";

interface TariffCardProps {
  selectedTariff: TariffName;
  setSelectedTariff: (tariff: TariffName) => void;

  customDayRate: number;
  setCustomDayRate: (rate: number) => void;

  customNightRate: number;
  setCustomNightRate: (rate: number) => void;
}

export default function TariffCard({
  selectedTariff,
  setSelectedTariff,
  customDayRate,
  setCustomDayRate,
  customNightRate,
  setCustomNightRate,
}: TariffCardProps) {
  const tariff = tariffs[selectedTariff];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <label className="mb-2 block text-sm font-medium">
        Charging Tariff
      </label>

      <select
        value={selectedTariff}
        onChange={(e) =>
          setSelectedTariff(
            e.target.value as TariffName
          )
        }
        className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-white"
      >
        {Object.keys(tariffs).map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <div className="mt-4">
        {selectedTariff === "Custom" ? (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
                Day Rate (p/kWh)
              </label>

              <input
                type="number"
                value={customDayRate}
                onChange={(e) =>
                  setCustomDayRate(
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
                Night Rate (p/kWh)
              </label>

              <input
                type="number"
                value={customNightRate}
                onChange={(e) =>
                  setCustomNightRate(
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
  <div className="grid grid-cols-2 gap-4">
    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">
        Supplier
      </div>

      <div className="mt-1 font-medium">
        {tariff.supplier}
      </div>
    </div>

    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">
        Standing Charge
      </div>

      <div className="mt-1 font-medium">
        {tariff.standingCharge}p/day
      </div>
    </div>

    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">
        Day Rate
      </div>

      <div className="mt-1 text-xl font-bold">
        {tariff.dayRate}p
      </div>
    </div>

    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">
        Night Rate
      </div>

      <div className="mt-1 text-xl font-bold text-cyan-400">
        {tariff.nightRate}p
      </div>
    </div>

    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">
        Off-Peak Window
      </div>

      <div className="mt-1 font-medium">
        {tariff.offPeakWindow}
      </div>
    </div>

    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">
        Smart Charging
      </div>

      <div className="mt-1 font-medium">
        {tariff.smartTariff ? (
          <span className="text-green-400">
            ✅ Supported
          </span>
        ) : (
          <span className="text-slate-400">
            Standard Tariff
          </span>
        )}
      </div>
    </div>
  </div>

  {tariff.recommendation && (
    <div className="mt-4 rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-3 text-sm text-cyan-300">
      ✓ Currently one of the strongest EV tariff options in the UK.
    </div>
  )}
</div>
        )}
      </div>
    </div>
  );
}