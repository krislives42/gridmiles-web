"use client";

import { useState } from "react";
import { createClient } from "@/app/lib/supabase/client";

interface SetPasswordCardProps {
  initialHasPassword?: boolean;
}

export default function SetPasswordCard({
  initialHasPassword = false,
}: SetPasswordCardProps) {
  const [hasPassword, setHasPassword] = useState(initialHasPassword);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setPassword("");
    setConfirm("");
    setHasPassword(true);
    setSaved(true);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {hasPassword ? "Change Account Password" : "Optional Password Login"}
          </h2>
          <p className="mt-1 max-w-xl text-xs text-slate-400">
            {hasPassword
              ? "Update your GridMiles sign-in password below. Magic Link sign-in will also remain available anytime."
              : "Signed in with a Magic Link? Set a password below so you can also sign in with your email and password anytime."}
          </p>
        </div>

        <form
          onSubmit={handleSavePassword}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <input
            type="password"
            minLength={8}
            required
            placeholder="New password (8+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-10 rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white"
          />
          <input
            type="password"
            minLength={8}
            required
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="h-10 rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-10 shrink-0 cursor-pointer rounded-xl bg-slate-800 px-4 text-sm font-medium text-white transition hover:bg-cyan-600 disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : hasPassword
              ? "Update Password"
              : "Set Password"}
          </button>
        </form>
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
      {saved && (
        <p className="mt-3 text-xs text-emerald-400">
          ✔ Password updated. You can sign in with either Magic Link or your
          email &amp; password.
        </p>
      )}
    </div>
  );
}
