"use client";

export type PersonaId = "fleet" | "hr" | "caravan" | "broker" | "depot";

export interface PersonaConfig {
  id: PersonaId;
  label: string;
  questionHint: string;
  targetTab: "fleet" | "bik" | "tow";
  presetKey?: "fleet" | "tow" | "sales";
  openEmbedByDefault?: boolean;
}

export const PERSONAS: PersonaConfig[] = [
  {
    id: "fleet",
    label: "Fleet & Ops Manager",
    questionHint: "Comparing EV energy vs. ICE fuel across company cars or vans",
    targetTab: "fleet",
    presetKey: "fleet",
  },
  {
    id: "hr",
    label: "HR & Salary Sacrifice",
    questionHint: "Modelling driver BiK, Class 1A NIC, and 5-year tax bands",
    targetTab: "bik",
  },
  {
    id: "caravan",
    label: "Caravan & Tow Dealer",
    questionHint: "Showroom range checks and rapid-charge math for buyers",
    targetTab: "tow",
    presetKey: "tow",
  },
  {
    id: "broker",
    label: "Lease / Broker Partner",
    questionHint: "White-label embeds and quote-flow calculators",
    targetTab: "bik",
    openEmbedByDefault: true,
  },
  {
    id: "depot",
    label: "Charging & Depot Policy",
    questionHint: "Home reimbursement vs. public rapid tariff ROI",
    targetTab: "fleet",
    presetKey: "sales",
  },
];

export default function PersonaOpener({
  selected,
  onSelect,
}: {
  selected: PersonaId | null;
  onSelect: (persona: PersonaConfig) => void;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-sm font-semibold text-white">
          Quick route: what best describes your operation?
        </h2>
        <span className="text-xs text-slate-400">
          Pick one to load tailored defaults — or use the tabs below anytime.
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PERSONAS.map((persona) => {
          const active = selected === persona.id;
          return (
            <button
              key={persona.id}
              type="button"
              onClick={() => onSelect(persona)}
              className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                active
                  ? "border-teal-400 bg-teal-400/15 text-white"
                  : "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <div>
                <p className="text-xs font-semibold">{persona.label}</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-400">
                  {persona.questionHint}
                </p>
              </div>
              <span className="mt-3 text-[11px] font-medium text-teal-300">
                {active ? "Active demo →" : "Load demo →"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
