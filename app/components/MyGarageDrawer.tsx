"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/app/lib/supabase/client";
import {
  getGarageVehiclesAction,
  getUserGarageAction,
  saveUserGarageAction,
  type GarageVehicleOption,
  type UserGarageProfile,
} from "@/app/actions/garage";
import { tariffs } from "@/app/lib/tariffs";
import type { EfficiencyScenario } from "@/app/lib/efficiency";

export default function MyGarageDrawer() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [isOpen, setIsOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSendingLink, setIsSendingLink] = useState(false);

  const [sortedVehicles, setSortedVehicles] = useState<GarageVehicleOption[]>(
    []
  );
  const [primarySlug, setPrimarySlug] = useState("");
  const [homeTariffId, setHomeTariffId] = useState("eon-next-drive");
  const [customHomePence, setCustomHomePence] = useState<string>("");
  const [defaultScenario, setDefaultScenario] =
    useState<EfficiencyScenario>("solo");
  const [towedWeightKg, setTowedWeightKg] = useState<number>(1450);
  const [rigName, setRigName] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;

    Promise.all([getGarageVehiclesAction(), getUserGarageAction()]).then(
      ([vehicleList, { userEmail: email, garage }]) => {
        if (!active) return;
        setSortedVehicles(vehicleList);
        setUserEmail(email);

        if (garage?.primaryVehicleSlug) {
          setPrimarySlug(garage.primaryVehicleSlug);
        } else if (vehicleList[0]?.slug) {
          setPrimarySlug(vehicleList[0].slug);
        }

        if (garage) {
          setHomeTariffId(garage.homeTariffId);
          setCustomHomePence(
            garage.customHomePence !== null
              ? String(garage.customHomePence)
              : ""
          );
          setDefaultScenario(garage.defaultScenario);
          setTowedWeightKg(garage.towedWeightKg || 1450);
          setRigName(garage.rigName ?? "");
        }
      }
    );

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setMagicLinkSent(false);

    if (!emailInput.trim()) return;
    setIsSendingLink(true);

    const nextPath =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/route-estimator";

    const { error } = await supabase.auth.signInWithOtp({
      email: emailInput.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });

    setIsSendingLink(false);

    if (error) {
      setAuthError(error.message);
    } else {
      setMagicLinkSent(true);
    }
  };

  const handleSaveGarage = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);

    const isTowing =
      defaultScenario === "caravan" || defaultScenario === "trailer";

    const payload: UserGarageProfile = {
      primaryVehicleSlug: primarySlug || null,
      secondaryVehicleSlug: null,
      homeTariffId,
      customHomePence:
        customHomePence.trim() !== "" ? Number(customHomePence) : null,
      defaultScenario,
      towedWeightKg: isTowing ? towedWeightKg : 0,
      rigName: isTowing ? rigName : null,
    };

    startTransition(async () => {
      const res = await saveUserGarageAction(payload);
      if (res.ok) {
        setSaveMessage("✅ Garage saved! Your defaults will auto-load.");
        router.refresh();
      } else {
        setSaveMessage(`⚠️ ${res.error ?? "Failed to save."}`);
      }
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsOpen(false);
    router.refresh();
  };

  const savedVehicle = sortedVehicles.find((v) => v.slug === primarySlug);
  const tariffKeys = Object.keys(tariffs);
  const isTowing =
    defaultScenario === "caravan" || defaultScenario === "trailer";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-white"
      >
        <span>{userEmail ? "🚙" : "🔐"}</span>
        <span>
          {userEmail
            ? savedVehicle
              ? `${savedVehicle.make} ${savedVehicle.model}`
              : "My Garage"
            : "My Garage"}
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-slate-800 bg-slate-950 p-6 text-white shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    GridMiles Account
                  </span>
                  <h2 className="text-xl font-bold">My EV &amp; Tow Garage</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="cursor-pointer rounded-lg border border-slate-800 px-2.5 py-1 text-sm text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {!userEmail ? (
                <form onSubmit={handleSendMagicLink} className="space-y-4">
                  <p className="text-sm text-slate-300">
                    Sign in with a one-click magic link (no password needed) to
                    save your EV, home smart tariff, and caravan or trailer
                    weight across visits.
                  </p>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.co.uk"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingLink}
                    className="h-11 w-full cursor-pointer rounded-xl bg-cyan-500 text-sm font-bold text-black transition hover:bg-cyan-400 disabled:opacity-50"
                  >
                    {isSendingLink
                      ? "Sending Magic Link..."
                      : "Send Sign-In Link →"}
                  </button>

                  {magicLinkSent && (
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                      ✉️ Check your inbox for <strong>{emailInput}</strong>{" "}
                      and click the sign-in link to unlock your Garage.
                    </div>
                  )}

                  {authError && (
                    <p className="text-xs font-medium text-red-400">
                      {authError}
                    </p>
                  )}
                </form>
              ) : (
                <form onSubmit={handleSaveGarage} className="space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-400">
                    Signed in as{" "}
                    <strong className="text-slate-200">{userEmail}</strong>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Primary Electric Vehicle
                    </label>
                    <select
                      value={primarySlug}
                      onChange={(e) => setPrimarySlug(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                    >
                      {sortedVehicles.map((v) => (
                        <option key={v.slug} value={v.slug}>
                          {v.make} {v.model} {v.variant}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Home Electricity Tariff
                    </label>
                    <select
                      value={homeTariffId}
                      onChange={(e) => setHomeTariffId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                    >
                      {tariffKeys.map((key) => (
                        <option key={key} value={key}>
                          {key}
                        </option>
                      ))}
                    </select>
                  </div>

                  {homeTariffId === "Custom" && (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-400">
                        Custom Home Off-Peak Rate (p/kWh)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        placeholder="e.g. 7.0"
                        value={customHomePence}
                        onChange={(e) => setCustomHomePence(e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                      />
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Default Load / Towing Setup
                    </label>
                    <select
                      value={defaultScenario}
                      onChange={(e) =>
                        setDefaultScenario(
                          e.target.value as EfficiencyScenario
                        )
                      }
                      className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                    >
                      <option value="solo">🚗 Solo Driving</option>
                      <option value="roof_box">🧳 Roof Box / Bikes</option>
                      <option value="trailer">🛻 Box / Utility Trailer</option>
                      <option value="caravan">🏕️ Touring Caravan</option>
                    </select>
                  </div>

                  {isTowing && (
                    <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-amber-200">
                          Caravan / Trailer Name (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Swift Conqueror 530"
                          value={rigName}
                          onChange={(e) => setRigName(e.target.value)}
                          className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-amber-200">
                            MTPLM / Laden Weight
                          </span>
                          <span className="font-bold text-amber-300">
                            {towedWeightKg.toLocaleString()} kg
                          </span>
                        </div>
                        <input
                          type="range"
                          min={300}
                          max={2500}
                          step={50}
                          value={towedWeightKg}
                          onChange={(e) =>
                            setTowedWeightKg(Number(e.target.value))
                          }
                          className="w-full accent-amber-400"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isPending}
                    className="h-11 w-full cursor-pointer rounded-xl bg-cyan-500 text-sm font-bold text-black transition hover:bg-cyan-400 disabled:opacity-50"
                  >
                    {isPending ? "Saving..." : "Save Garage Defaults"}
                  </button>

                  {saveMessage && (
                    <p className="text-xs font-medium text-emerald-300">
                      {saveMessage}
                    </p>
                  )}
                </form>
              )}
            </div>

            {userEmail && (
              <div className="mt-6 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full cursor-pointer rounded-xl border border-slate-800 py-2.5 text-xs font-semibold text-slate-400 transition hover:border-red-500/40 hover:text-red-300"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
