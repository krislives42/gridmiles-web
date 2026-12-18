"use client";

export interface Tariff {
  id: string;
  slug: string;
  name: string;
  supplier: string;
  unit_rate_peak: number;
  unit_rate_offpeak: number | null;
  standing_charge: number;
  offpeak_window: string | null;
  smart_tariff: boolean;
  is_recommended: boolean;
  official_url: string;
  last_verified_at?: string;
  affiliate_enabled?: boolean;
}

interface TariffCardProps {
  tariffs: Tariff[];
  selectedTariff: string; // tariff slug or "custom"
  setSelectedTariff: (slug: string) => void;

  customDayRate: number;
  setCustomDayRate: (rate: number) => void;

  customNightRate: number;
  setCustomNightRate: (rate: number) => void;
}

export default function TariffCard({
  tariffs,
  selectedTariff,
  setSelectedTariff,
  customDayRate,
  setCustomDayRate,
  customNightRate,
  setCustomNightRate,
}: TariffCardProps) {
  const tariff = tariffs.find((t) => t.slug === selectedTariff);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <label className="mb-2 block text-sm font-medium">
        Charging Tariff
      </label>

      <select
        value={selectedTariff}
        onChange={(e) => setSelectedTariff(e.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-white"
      >
        {tariffs.map((t) => (
          <option key={t.slug} value={t.slug}>
            {t.name}
          </option>
        ))}
        <option value="custom">Custom</option>
      </select>

      <div className="mt-4">
        {selectedTariff === "custom" ? (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
                Day Rate (p/kWh)
              </label>
              <input
                type="number"
                value={customDayRate}
                onChange={(e) => setCustomDayRate(Number(e.target.value))}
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
                onChange={(e) => setCustomNightRate(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
              />
            </div>
          </div>
        ) : tariff ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Supplier
                </div>
                <div className="mt-1 font-medium">{tariff.supplier}</div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Standing Charge
                </div>
                <div className="mt-1 font-medium">
                  {tariff.standing_charge}p/day
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Day Rate
                </div>
                <div className="mt-1 text-xl font-bold">
                  {tariff.unit_rate_peak}p
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Night Rate
                </div>
                <div className="mt-1 text-xl font-bold text-cyan-400">
                  {tariff.unit_rate_offpeak ?? tariff.unit_rate_peak}p
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Off-Peak Window
                </div>
                <div className="mt-1 font-medium">
                  {tariff.offpeak_window || "—"}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Smart Charging
                </div>
                <div className="mt-1 font-medium">
                  {tariff.smart_tariff ? (
                    <span className="text-green-400">✅ Supported</span>
                  ) : (
                    <span className="text-slate-400">Standard Tariff</span>
                  )}
                </div>
              </div>
            </div>

            {tariff.is_recommended && (
              <div className="mt-4 rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-3 text-sm text-cyan-300">
                ✓ Currently one of the strongest EV tariff options in the UK.
              </div>
            )}

            {/* Subtle, unbiased outbound link */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
              <span>
                {tariff.last_verified_at
                  ? `Verified ${new Date(tariff.last_verified_at).toLocaleDateString("en-GB", {
                      month: "short",
                      year: "numeric",
                    })}`
                  : "UK Tariff"}
              </span>
              <a
                href={`/api/go/${tariff.slug}?src=tariff_card`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-cyan-400 transition hover:text-cyan-300"
              >
                View tariff →
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
