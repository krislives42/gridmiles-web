import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { createClient } from "@/app/lib/supabase/server";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { revalidatePlatformCachesAction } from "./actions";

async function getTotalRegisteredUsers(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<{ count: number | null; source: "auth" | "profiles" | "unavailable" }> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceRoleKey) {
    try {
      const adminAuthClient = createSupabaseAdminClient(
        supabaseUrl,
        serviceRoleKey,
        {
          auth: {
            autoRefreshToken: false,
            persistSession: false,
          },
        }
      );

      const { data, error } = await adminAuthClient.auth.admin.listUsers({
        page: 1,
        perPage: 1,
      });

      if (!error && typeof data?.total === "number") {
        return { count: data.total, source: "auth" };
      }
    } catch {
      // Fall through to profiles table count
    }
  }

  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (!error && typeof count === "number") {
    return { count, source: "profiles" };
  }

  return { count: null, source: "unavailable" };
}

async function AdminDashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    redirect("/");
  }

  const [
    vehicles,
    { data: pendingSubmissions },
    { data: approvedSubmissions },
    userStats,
  ] = await Promise.all([
    getMappedVehicles(),
    supabase
      .from("efficiency_submissions")
      .select(
        "id, vehicle_slug, efficiency, scenario, towed_weight_kg, weather, user_id, created_at"
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
    supabase
      .from("efficiency_submissions")
      .select("id, vehicle_slug, scenario, user_id")
      .eq("status", "approved"),
    getTotalRegisteredUsers(supabase),
  ]);

  const totalVehicles = vehicles.length;
  const manufacturerCount = new Set(vehicles.map((v) => v.make)).size;
  const vehicleNameBySlug = new Map(
    vehicles.map((v) => [v.slug, `${v.make} ${v.model} ${v.variant}`.trim()])
  );

  // Fleet capability & tax breakdown
  const grantBand1Count = vehicles.filter(
    (v) => v.electricCarGrantBand === "band1"
  ).length;
  const grantBand2Count = vehicles.filter(
    (v) => v.electricCarGrantBand === "band2"
  ).length;
  const overLuxuryVedCount = vehicles.filter(
    (v) => v.price !== null && v.price > 50000
  ).length;
  const towRatedCount = vehicles.filter(
    (v) => v.towLimit !== null && v.towLimit > 0
  ).length;
  const v2lCount = vehicles.filter((v) => v.v2lCapable).length;
  const heatPumpCount = vehicles.filter((v) => v.heatPumpStandard).length;

  // Data completeness checks across the EV database
  const specChecks = [
    {
      key: "charging10to80Mins",
      label: "10–80% Rapid Charge Time",
      present: vehicles.filter(
        (v) => v.charging10to80Mins !== null && v.charging10to80Mins > 0
      ).length,
      note: "Powers WinterRangeChargeCard & TowingMatcher stop times",
    },
    {
      key: "insurance",
      label: "Insurance Rating (VRR or Group 1–50)",
      present: vehicles.filter(
        (v) => v.vehicleRiskRating !== null || v.insuranceGroup !== null
      ).length,
      note: "Used in 4-year TCO & BiK insurance estimates",
    },
    {
      key: "estimatedUsedPrice",
      label: "Estimated Used Price",
      present: vehicles.filter(
        (v) => v.estimatedUsedPrice !== null && v.estimatedUsedPrice > 0
      ).length,
      note: "Powers 2-year-old used TCO & Used EV Finder",
    },
    {
      key: "efficiency",
      label: "Real-World Efficiency (mi/kWh)",
      present: vehicles.filter(
        (v) => v.efficiency !== null && v.efficiency > 0
      ).length,
      note: "Required for Cheapest to Run guide & running cost math",
    },
    {
      key: "rangeReal",
      label: "Real-World Range (miles)",
      present: vehicles.filter((v) => v.rangeReal !== null && v.rangeReal > 0)
        .length,
      note: "Core baseline for route & weather range estimates",
    },
    {
      key: "price",
      label: "List Price (RRP £)",
      present: vehicles.filter((v) => v.price !== null && v.price > 0).length,
      note: "Required for BiK tax, grants & £50k VED checks",
    },
  ];

  // Community log metrics
  const pendingList = pendingSubmissions ?? [];
  const approvedList = approvedSubmissions ?? [];
  const caravanLogsCount = approvedList.filter(
    (s) => s.scenario === "caravan"
  ).length;
  const memberLogsCount = approvedList.filter((s) => Boolean(s.user_id)).length;

  // Top 5 most-logged EVs
  const logCountsBySlug = new Map<string, number>();
  for (const row of approvedList) {
    logCountsBySlug.set(
      row.vehicle_slug,
      (logCountsBySlug.get(row.vehicle_slug) ?? 0) + 1
    );
  }
  const topLoggedVehicles = Array.from(logCountsBySlug.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([slug, count]) => ({
      slug,
      name: vehicleNameBySlug.get(slug) ?? slug,
      count,
    }));

  return (
    <div className="space-y-8">
      {/* Primary Admin Navigation Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link
          href="/admin/vehicles"
          className="group rounded-3xl border border-slate-800 bg-slate-900 p-6 transition hover:border-cyan-500/60 hover:bg-slate-900/90"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
              {totalVehicles} EVs • {manufacturerCount} Makes
            </span>
            <span className="text-sm text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-400">
              Open →
            </span>
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">
            Vehicle Database
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Edit prices, grant bands, VRR insurance ratings, 10–80% charge times
            and towing specs.
          </p>
        </Link>

        <Link
          href="/admin/submissions"
          className={`group rounded-3xl border p-6 transition ${
            pendingList.length > 0
              ? "border-amber-500/40 bg-amber-500/5 hover:border-amber-400"
              : "border-slate-800 bg-slate-900 hover:border-cyan-500/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                pendingList.length > 0
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-emerald-500/15 text-emerald-300"
              }`}
            >
              {pendingList.length > 0
                ? `${pendingList.length} Pending Review`
                : "Queue Clear (0 Pending)"}
            </span>
            <span className="text-sm text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-400">
              Moderate →
            </span>
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">
            Community Efficiency Logs
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Approve or reject solo, winter and caravan towing logs (
            {approvedList.length} approved live).
          </p>
        </Link>

        <Link
          href="/admin/import"
          className="group rounded-3xl border border-slate-800 bg-slate-900 p-6 transition hover:border-cyan-500/60 hover:bg-slate-900/90"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
              Bulk Upsert
            </span>
            <span className="text-sm text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-400">
              Import →
            </span>
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">
            Bulk Vehicle Import
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Upload or batch-update UK EV specifications and refresh cached
            pages.
          </p>
        </Link>
      </section>

      {/* Platform & Fleet KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Registered Users
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {userStats.count !== null ? userStats.count.toLocaleString() : "—"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {userStats.source === "auth"
              ? "Supabase Auth accounts"
              : userStats.source === "profiles"
                ? "Active member profiles"
                : "Add service key to view"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Approved Logs
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {approvedList.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {caravanLogsCount} caravan • {memberLogsCount} member
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            UK EV Grant
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {grantBand1Count + grantBand2Count}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {grantBand1Count} Band 1 • {grantBand2Count} Band 2
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Tow-Rated EVs
          </p>
          <p className="mt-2 text-3xl font-bold text-cyan-400">
            {towRatedCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {v2lCount} V2L • {heatPumpCount} heat pump
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            £50k+ Luxury VED
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-300">
            {overLuxuryVedCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {totalVehicles - overLuxuryVedCount} under £50k
          </p>
        </div>
      </section>

      {/* Two-Column Operational Panel */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Database Spec Completeness Audit */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                Vehicle Spec Completeness Audit
              </h2>
              <p className="text-xs text-slate-400">
                Coverage across all {totalVehicles} live vehicles in Supabase
              </p>
            </div>
            <Link
              href="/admin/vehicles"
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              Edit Vehicles →
            </Link>
          </div>

          <div className="space-y-4">
            {specChecks.map((item) => {
              const missing = Math.max(0, totalVehicles - item.present);
              const pct =
                totalVehicles > 0
                  ? Math.round((item.present / totalVehicles) * 100)
                  : 0;

              return (
                <div
                  key={item.key}
                  className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-200">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="text-slate-400">
                        {item.present} / {totalVehicles} ({pct}%)
                      </span>
                      {missing > 0 ? (
                        <Link
                          href={`/admin/vehicles?missing=${item.key}`}
                          className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-300 transition hover:bg-amber-500/25"
                        >
                          {missing} missing →
                        </Link>
                      ) : (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                          100% Complete
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        pct === 100
                          ? "bg-emerald-500"
                          : pct >= 85
                            ? "bg-cyan-500"
                            : "bg-amber-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">{item.note}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Pending Preview, Most Logged & Cache Controls */}
        <div className="space-y-6">
          {/* Pending Queue Preview */}
          <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Pending Logs</h2>
              <Link
                href="/admin/submissions"
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Open Queue →
              </Link>
            </div>

            {pendingList.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
                No efficiency submissions awaiting moderation.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingList.slice(0, 5).map((row) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-slate-200">
                        {vehicleNameBySlug.get(row.vehicle_slug) ??
                          row.vehicle_slug}
                      </span>
                      <span className="shrink-0 font-bold text-cyan-400">
                        {Number(row.efficiency).toFixed(2)} mi/kWh
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-slate-500">
                      <span>
                        {row.scenario} • {row.weather}
                        {row.towed_weight_kg
                          ? ` (${row.towed_weight_kg} kg)`
                          : ""}
                      </span>
                      <span>
                        {new Date(row.created_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Most-Logged EVs */}
          <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">
              Most-Logged EVs
            </h2>

            {topLoggedVehicles.length === 0 ? (
              <p className="text-xs text-slate-400">
                No approved efficiency logs yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-800">
                {topLoggedVehicles.map((item) => (
                  <div
                    key={item.slug}
                    className="flex items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <Link
                      href={`/vehicles/${item.slug}`}
                      className="truncate font-medium text-slate-200 hover:text-cyan-400"
                    >
                      {item.name}
                    </Link>
                    <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                      {item.count} {item.count === 1 ? "log" : "logs"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Cache & Revalidation Controls */}
          <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-bold text-white">Cache Controls</h2>
            <p className="mt-1 text-xs text-slate-400">
              Flush Next.js 16 <code>&quot;use cache&quot;</code> tags
              immediately after direct Supabase edits.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <form action={revalidatePlatformCachesAction}>
                <input type="hidden" name="target" value="vehicles" />
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-left text-xs font-semibold text-slate-200 transition hover:border-cyan-500 hover:text-cyan-300"
                >
                  Flush Vehicles Cache (<code>vehicles</code>)
                </button>
              </form>

              <form action={revalidatePlatformCachesAction}>
                <input type="hidden" name="target" value="efficiency" />
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-left text-xs font-semibold text-slate-200 transition hover:border-cyan-500 hover:text-cyan-300"
                >
                  Flush Efficiency Cache (<code>efficiency</code>)
                </button>
              </form>

              <form action={revalidatePlatformCachesAction}>
                <input type="hidden" name="target" value="all" />
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-cyan-600 px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-cyan-700"
                >
                  Flush All Platform Caches
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function AdminLandingPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl space-y-8 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              GridMiles Control Centre
            </p>
            <h1 className="mt-1 text-2xl font-bold lg:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Fleet spec health, community moderation queue and cache controls.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:text-white"
          >
            View Live Site →
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="space-y-6 animate-pulse">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="h-36 rounded-3xl border border-slate-800 bg-slate-900" />
                <div className="h-36 rounded-3xl border border-slate-800 bg-slate-900" />
                <div className="h-36 rounded-3xl border border-slate-800 bg-slate-900" />
              </div>
              <div className="h-72 rounded-3xl border border-slate-800 bg-slate-900" />
            </div>
          }
        >
          <AdminDashboardContent />
        </Suspense>
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}
