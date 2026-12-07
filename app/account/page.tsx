import { Suspense } from "react";
import { redirect } from "next/navigation";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { createClient } from "@/app/lib/supabase/server";
import {
  getGarageVehiclesAction,
  getUserGarageAction,
} from "@/app/actions/garage";
import AccountHeaderCard from "@/app/actions/AccountHeaderCard";
import GarageSettingsCard, {
  type GarageVehicleMeta,
} from "./GarageSettingsCard";
import SubmissionsCard, {
  type AccountSubmissionItem,
} from "./SubmissionsCard";
import SetPasswordCard from "./SetPasswordCard";

function estimateSubmissionPoints(sub: AccountSubmissionItem): number {
  if (sub.scenario === "caravan" || sub.scenario === "trailer") return 25;
  if (sub.weather === "winter" || sub.weather === "cold") return 15;
  return 10;
}

async function AccountContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const [
    { data: claimsData },
    { data: profile },
    { data: submissionsData },
    { data: ledger },
    { data: adminRow },
    { data: vehicleSpecs },
    garageVehicles,
    { garage },
  ] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("efficiency_submissions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("point_ledger")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("vehicles")
      .select("slug, towing_capacity_braked_kg, efficiency_mi_per_kwh"),
    getGarageVehiclesAction(),
    getUserGarageAction(),
  ]);

  const amrList =
    (claimsData?.claims?.amr as Array<{ method: string }> | undefined) ?? [];
  const signedInWithPassword = amrList.some(
    (entry) => entry.method === "password"
  );

  // Enrich garage vehicle options with towing capacity and official efficiency
  const specMap = new Map(
    (vehicleSpecs ?? []).map((v) => [
      v.slug,
      {
        towingCapacityKg: v.towing_capacity_braked_kg ?? null,
        efficiencyMiPerKwh: v.efficiency_mi_per_kwh ?? null,
      },
    ])
  );

  const enrichedGarageVehicles: GarageVehicleMeta[] = garageVehicles.map(
    (v) => ({
      ...v,
      towingCapacityKg: specMap.get(v.slug)?.towingCapacityKg ?? null,
      efficiencyMiPerKwh: specMap.get(v.slug)?.efficiencyMiPerKwh ?? null,
    })
  );

  const submissions = (submissionsData ?? []) as AccountSubmissionItem[];
  const approvedSubs = submissions.filter((s) => s.status === "approved");
  const pendingSubs = submissions.filter((s) => s.status === "pending");

  const pendingPoints = pendingSubs.reduce(
    (acc, sub) => acc + estimateSubmissionPoints(sub),
    0
  );

  const soloApproved = approvedSubs.filter(
    (s) => s.scenario === "solo" || s.scenario === "roof_box"
  );
  const towApproved = approvedSubs.filter(
    (s) => s.scenario === "caravan" || s.scenario === "trailer"
  );

  const avgSoloEfficiency =
    soloApproved.length > 0
      ? (
          soloApproved.reduce((sum, s) => sum + Number(s.efficiency), 0) /
          soloApproved.length
        ).toFixed(2)
      : null;

  const avgTowEfficiency =
    towApproved.length > 0
      ? (
          towApproved.reduce((sum, s) => sum + Number(s.efficiency), 0) /
          towApproved.length
        ).toFixed(2)
      : null;

  const totalLoggedMiles = approvedSubs.reduce(
    (sum, s) => sum + (Number(s.distance_miles) || 0),
    0
  );

  async function handleSignOut() {
    "use server";
    const client = await createClient();
    await client.auth.signOut();
    redirect("/");
  }

  return (
    <>
      {/* Profile Header, Inline Name Editor & Tier Progress */}
      <AccountHeaderCard
        email={user.email ?? ""}
        initialDisplayName={
          profile?.display_name || user.email?.split("@")[0] || "Driver"
        }
        points={profile?.points ?? 0}
        pendingPoints={pendingPoints}
        tier={profile?.tier ?? "member"}
        isAdmin={Boolean(adminRow)}
        signOutAction={handleSignOut}
      />

      {/* Personal Driver Telemetry Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs text-slate-400">Verified Logs</div>
          <div className="mt-1 text-2xl font-bold text-white">
            {approvedSubs.length}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs text-slate-400">Logged Distance</div>
          <div className="mt-1 text-2xl font-bold text-white">
            {totalLoggedMiles > 0
              ? `${totalLoggedMiles.toLocaleString()} mi`
              : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs text-slate-400">Avg Solo Efficiency</div>
          <div className="mt-1 text-2xl font-bold text-cyan-400">
            {avgSoloEfficiency ? `${avgSoloEfficiency} mi/kWh` : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs text-slate-400">Avg Towing Efficiency</div>
          <div className="mt-1 text-2xl font-bold text-amber-300">
            {avgTowEfficiency ? `${avgTowEfficiency} mi/kWh` : "—"}
          </div>
        </div>
      </div>

      {/* My EV & Towing Garage */}
      <GarageSettingsCard
        vehicles={enrichedGarageVehicles}
        initialGarage={garage}
      />

      {/* Two-column grid: Submissions + Points Ledger */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SubmissionsCard initialSubmissions={submissions} />

        {/* Points Ledger */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">Points History</h2>
          <p className="mt-1 text-xs text-slate-400">
            Verified rewards credited to your GridMiles account.
          </p>

          {!ledger || ledger.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-6 text-center text-sm text-slate-400">
              Your points ledger will appear here as soon as your first
              submission is verified.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {ledger.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-200">
                      {entry.reason}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {new Date(entry.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>

                  <span className="font-bold text-emerald-400">
                    +{entry.points_awarded} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Password Settings */}
      <SetPasswordCard initialHasPassword={signedInWithPassword} />
    </>
  );
}

export default function AccountPage() {
  return (
    <SiteLayout>
      <div className="space-y-8">
        <Suspense
          fallback={
            <div className="space-y-6 animate-pulse">
              <div className="h-44 rounded-2xl border border-slate-800 bg-slate-900" />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="h-20 rounded-2xl border border-slate-800 bg-slate-900" />
                <div className="h-20 rounded-2xl border border-slate-800 bg-slate-900" />
                <div className="h-20 rounded-2xl border border-slate-800 bg-slate-900" />
                <div className="h-20 rounded-2xl border border-slate-800 bg-slate-900" />
              </div>
              <div className="h-64 rounded-2xl border border-slate-800 bg-slate-900" />
            </div>
          }
        >
          <AccountContent />
        </Suspense>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
