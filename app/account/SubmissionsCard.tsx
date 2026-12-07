"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  deletePendingSubmissionAction,
  toggleSubmissionShareAction,
} from "@/app/actions/account";

export interface AccountSubmissionItem {
  id: number;
  vehicle_slug: string;
  efficiency: number;
  scenario: string;
  towed_weight_kg: number | null;
  weather: string;
  distance_miles: number | null;
  share_enabled: boolean;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

interface SubmissionsCardProps {
  initialSubmissions: AccountSubmissionItem[];
}

function formatSlug(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function SubmissionsCard({
  initialSubmissions,
}: SubmissionsCardProps) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [isPending, startTransition] = useTransition();

  const handleToggleShare = (id: number, nextShare: boolean) => {
    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, share_enabled: nextShare } : item
      )
    );

    startTransition(async () => {
      const res = await toggleSubmissionShareAction(id, nextShare);
      if (!res.ok) {
        setSubmissions((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, share_enabled: !nextShare } : item
          )
        );
      }
    });
  };

  const handleDeletePending = (id: number) => {
    startTransition(async () => {
      const res = await deletePendingSubmissionAction(id);
      if (res.ok) {
        setSubmissions((prev) => prev.filter((item) => item.id !== id));
      }
    });
  };

  const handleExportCsv = () => {
    const headers = [
      "Date",
      "Vehicle",
      "Efficiency (mi/kWh)",
      "Scenario",
      "Towed Weight (kg)",
      "Weather",
      "Distance (miles)",
      "Status",
      "Shared Publicly",
    ];

    const rows = submissions.map((s) => [
      new Date(s.created_at).toISOString().slice(0, 10),
      formatSlug(s.vehicle_slug),
      Number(s.efficiency).toFixed(2),
      s.scenario,
      s.towed_weight_kg ?? 0,
      s.weather,
      s.distance_miles ?? "",
      s.status,
      s.share_enabled ? "Yes" : "No",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((val) => `"${String(val).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gridmiles-efficiency-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Your Efficiency Contributions
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Earn +10 pts for solo logs, +15 pts in winter, and +25 pts for
            caravan towing data once verified.
          </p>
        </div>

        {submissions.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-white"
          >
            ↓ Export CSV
          </button>
        )}
      </div>

      {submissions.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-6 text-center text-sm text-slate-400">
          No efficiency logs yet. Submit your real-world mi/kWh in the{" "}
          <Link
            href="/calculator"
            className="text-cyan-400 underline hover:text-cyan-300"
          >
            Cost Calculator
          </Link>{" "}
          to start earning points.
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm sm:flex-row sm:items-center"
            >
              <div>
                <Link
                  href={`/vehicles/${sub.vehicle_slug}`}
                  className="font-medium text-white hover:text-cyan-400"
                >
                  {formatSlug(sub.vehicle_slug)}
                </Link>
                <div className="mt-0.5 text-xs text-slate-400">
                  {Number(sub.efficiency).toFixed(2)} mi/kWh • {sub.scenario}
                  {sub.towed_weight_kg ? ` (${sub.towed_weight_kg} kg)` : ""} •{" "}
                  {sub.weather}
                  {sub.distance_miles ? ` • ${sub.distance_miles} mi` : ""}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    handleToggleShare(sub.id, !sub.share_enabled)
                  }
                  title="Control whether this log contributes to public community averages"
                  className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                    sub.share_enabled
                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20"
                      : "border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {sub.share_enabled ? "Public" : "Private"}
                </button>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    sub.status === "approved"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : sub.status === "rejected"
                      ? "bg-red-500/15 text-red-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {sub.status === "approved"
                    ? "Verified"
                    : sub.status === "rejected"
                    ? "Not Approved"
                    : "Pending"}
                </span>

                {sub.status === "pending" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeletePending(sub.id)}
                    title="Delete pending submission"
                    className="cursor-pointer rounded-lg border border-slate-800 px-2 py-0.5 text-xs text-slate-500 transition hover:border-red-500/40 hover:text-red-400"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
