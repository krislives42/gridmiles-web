"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { updateDisplayNameAction } from "@/app/actions/account";

const TIER_CONFIG: Record<
  string,
  { label: string; color: string; nextLabel?: string; nextThreshold?: number }
> = {
  member: {
    label: "Member",
    color: "border-slate-700 bg-slate-800 text-slate-300",
    nextLabel: "Contributor",
    nextThreshold: 50,
  },
  contributor: {
    label: "Contributor",
    color: "border-cyan-500/30 bg-cyan-500/15 text-cyan-300",
    nextLabel: "Verified Driver",
    nextThreshold: 250,
  },
  verified_driver: {
    label: "Verified Driver",
    color: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  },
  founding_member: {
    label: "Founding Member",
    color: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  },
};

interface AccountHeaderCardProps {
  email: string;
  initialDisplayName: string;
  points: number;
  pendingPoints: number;
  tier: string;
  isAdmin: boolean;
  pendingAdminCount?: number;
  signOutAction: () => Promise<void>;
}

export default function AccountHeaderCard({
  email,
  initialDisplayName,
  points,
  pendingPoints,
  tier,
  isAdmin,
  pendingAdminCount,
  signOutAction,
}: AccountHeaderCardProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [draftName, setDraftName] = useState(initialDisplayName);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const tierInfo = TIER_CONFIG[tier] ?? TIER_CONFIG.member;
  const progressPct = tierInfo.nextThreshold
    ? Math.min(100, Math.round((points / tierInfo.nextThreshold) * 100))
    : 100;
  const ptsRemaining = tierInfo.nextThreshold
    ? Math.max(0, tierInfo.nextThreshold - points)
    : 0;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await updateDisplayNameAction(draftName);
      if (res.ok) {
        setDisplayName(draftName.trim());
        setIsEditing(false);
      } else {
        setError(res.error ?? "Failed to update name.");
      }
    });
  };

  return (
    <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:flex-row lg:items-center lg:p-8">
      <div className="space-y-3">
        {isEditing ? (
          <form
            onSubmit={handleSaveName}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              minLength={2}
              maxLength={40}
              required
              autoFocus
              className="h-10 rounded-xl border border-cyan-500/50 bg-slate-950 px-3.5 text-lg font-bold text-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={isPending}
              className="h-10 cursor-pointer rounded-xl bg-cyan-600 px-3.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftName(displayName);
                setError(null);
                setIsEditing(false);
              }}
              className="h-10 cursor-pointer rounded-xl border border-slate-700 px-3 text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-white">{displayName}</h1>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              title="Edit display name"
              className="cursor-pointer rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-400 transition hover:border-slate-600 hover:text-white"
            >
              ✎ Edit Name
            </button>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${tierInfo.color}`}
            >
              {tierInfo.label}
            </span>
          </div>
        )}

        {error && <p className="text-xs text-red-400">{error}</p>}

        <p className="text-sm text-slate-400">{email}</p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
          <Link
            href="/calculator"
            className="rounded-xl bg-cyan-600 px-4 py-2 font-medium text-white transition hover:bg-cyan-500"
          >
            Log Real-World Efficiency (+10 to +25 pts)
          </Link>
          <Link
            href="/route-estimator"
            className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
          >
            Towing Route Estimator
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 font-medium text-amber-300 transition hover:bg-amber-500/20"
            >
              <span>Admin Dashboard →</span>
              {typeof pendingAdminCount === "number" &&
                pendingAdminCount > 0 && (
                  <span className="rounded-full bg-amber-500/25 px-2 py-0.5 text-xs font-bold text-amber-200">
                    {pendingAdminCount}
                  </span>
                )}
            </Link>
          )}
          <form action={signOutAction}>
            <button
              type="submit"
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800/40 px-4 py-2 font-medium text-slate-400 transition hover:border-slate-600 hover:text-white"
            >
              Sign Out
            </button>
          </form>
        </div>
      </div>

      {/* Points & Tier Progression Card */}
      <div className="min-w-[260px] rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wide text-cyan-300">
              GridMiles Balance
            </div>
            <div className="mt-1 text-4xl font-bold text-cyan-400">
              ⚡ {points.toLocaleString()}
            </div>
          </div>

          {pendingPoints > 0 && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-300">
              +{pendingPoints} pending
            </span>
          )}
        </div>

        {tierInfo.nextThreshold && tierInfo.nextLabel ? (
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Next: {tierInfo.nextLabel}</span>
              <span>
                {ptsRemaining > 0
                  ? `${ptsRemaining} pts to go`
                  : "Tier unlocked!"}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950/80">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="mt-3 text-xs text-slate-400">
            Top contributor tier unlocked
          </div>
        )}
      </div>
    </div>
  );
}
