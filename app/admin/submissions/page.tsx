import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { moderateSubmissionAction } from "./actions";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

async function AdminSubmissionsContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin/submissions");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    redirect("/");
  }

  const [{ data: pending }, { data: recentReviewed }, { data: vehicles }] =
    await Promise.all([
      supabase
        .from("efficiency_submissions")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: true }),
      supabase
        .from("efficiency_submissions")
        .select("*")
        .in("status", ["approved", "rejected"])
        .order("reviewed_at", { ascending: false })
        .limit(30),
      supabase.from("vehicles").select("slug, make, model, variant, efficiency"),
    ]);

  const vehicleMap = new Map(
    (vehicles ?? []).map((v) => [
      v.slug,
      {
        name: `${v.make} ${v.model} ${v.variant}`,
        baseline: v.efficiency,
      },
    ])
  );

  async function handleApprove(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    const slug = String(formData.get("slug"));
    await moderateSubmissionAction(id, slug, "approved");
  }

  async function handleReject(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    const slug = String(formData.get("slug"));
    await moderateSubmissionAction(id, slug, "rejected");
  }

  return (
    <>
      {/* Pending Queue */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Pending Review</h2>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
            {pending?.length ?? 0}
          </span>
        </div>

        {!pending || pending.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
            Queue is clear — no pending efficiency submissions right now.
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((row) => {
              const veh = vehicleMap.get(row.vehicle_slug);
              return (
                <div
                  key={row.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:flex-row md:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">
                        {veh?.name ?? row.vehicle_slug}
                      </span>
                      <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                        {Number(row.efficiency).toFixed(2)} mi/kWh
                      </span>
                      {veh?.baseline && (
                        <span className="text-xs text-slate-500">
                          (DB baseline: {veh.baseline} mi/kWh)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                      <span>Scenario: {row.scenario}</span>
                      {row.towed_weight_kg && (
                        <span>Towed: {row.towed_weight_kg} kg</span>
                      )}
                      <span>Weather: {row.weather}</span>
                      {row.distance_miles && (
                        <span>Distance: {row.distance_miles} mi</span>
                      )}
                      <span>
                        Submitter:{" "}
                        {row.user_id ? (
                          <strong className="text-emerald-400">
                            Member (earns points)
                          </strong>
                        ) : (
                          "Guest"
                        )}
                      </span>
                      <span>
                        {new Date(row.created_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <form action={handleApprove}>
                      <input type="hidden" name="id" value={row.id} />
                      <input
                        type="hidden"
                        name="slug"
                        value={row.vehicle_slug}
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
                      >
                        Approve
                      </button>
                    </form>

                    <form action={handleReject}>
                      <input type="hidden" name="id" value={row.id} />
                      <input
                        type="hidden"
                        name="slug"
                        value={row.vehicle_slug}
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
                      >
                        Reject
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Moderated */}
      {recentReviewed && recentReviewed.length > 0 && (
        <section className="space-y-3 pt-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Recently Reviewed (Last 30)
          </h2>
          <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900">
            {recentReviewed.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
              >
                <div className="space-y-0.5">
                  <div>
                    <span className="font-medium text-slate-200">
                      {vehicleMap.get(row.vehicle_slug)?.name ??
                        row.vehicle_slug}
                    </span>{" "}
                    <span className="text-slate-400">
                      — {Number(row.efficiency).toFixed(2)} mi/kWh (
                      {row.scenario} • {row.weather})
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {row.user_id ? "Member submission" : "Guest submission"} •{" "}
                    {new Date(row.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      row.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {row.status}
                  </span>

                  {row.status === "approved" ? (
                    <form action={handleReject}>
                      <input type="hidden" name="id" value={row.id} />
                      <input
                        type="hidden"
                        name="slug"
                        value={row.vehicle_slug}
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
                      >
                        Reject
                      </button>
                    </form>
                  ) : (
                    <form action={handleApprove}>
                      <input type="hidden" name="id" value={row.id} />
                      <input
                        type="hidden"
                        name="slug"
                        value={row.vehicle_slug}
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        Re-approve
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function AdminSubmissionsPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl space-y-8 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold">
              Community Efficiency Moderation
            </h1>
            <p className="text-sm text-slate-400">
              Approving member logs automatically awards GridMiles points and
              refreshes cached vehicle averages.
            </p>
          </div>
          <Link
            href="/admin/vehicles"
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:text-white"
          >
            ← Back to Admin
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="space-y-4 animate-pulse">
              <div className="h-28 rounded-2xl border border-slate-800 bg-slate-900" />
              <div className="h-28 rounded-2xl border border-slate-800 bg-slate-900" />
              <div className="h-28 rounded-2xl border border-slate-800 bg-slate-900" />
            </div>
          }
        >
          <AdminSubmissionsContent />
        </Suspense>
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}
