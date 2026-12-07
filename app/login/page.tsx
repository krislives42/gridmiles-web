"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { createClient } from "@/app/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/account";

  const [mode, setMode] = useState<"magic" | "password" | "register">("magic");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ title: string; body: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });

    setLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }

    setNotice({
      title: "Check your inbox",
      body: `We've sent a one-click sign-in link to ${email}. No password required — new accounts are created automatically.`,
    });
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (mode === "register") {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: redirectTo },
      });

      setLoading(false);

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      // If Supabase email confirmation is disabled, user is signed in immediately
      if (data.session) {
        router.push(nextPath);
        router.refresh();
        return;
      }

      setNotice({
        title: "Confirm your email to finish registering",
        body: `We've sent a confirmation link to ${email}. Click it to activate your GridMiles account.`,
      });
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push(nextPath);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="text-2xl font-bold text-white">
          {mode === "register"
            ? "Create a GridMiles Account"
            : "Sign In or Create Account"}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Sync your Garage across devices, save routes, and earn GridMiles
          points for verified real-world efficiency logs.
        </p>

        {notice ? (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <div className="font-semibold">{notice.title}</div>
            <p className="mt-1 text-slate-300">{notice.body}</p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="mt-3 cursor-pointer text-xs text-cyan-400 underline hover:text-cyan-300"
            >
              Use a different email address
            </button>
          </div>
        ) : mode === "magic" ? (
          <form onSubmit={handleMagicLink} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-white"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-cyan-600 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
            >
              {loading ? "Sending Magic Link..." : "Send Magic Link"}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode("password");
                  setError(null);
                }}
                className="cursor-pointer text-xs text-slate-400 hover:text-slate-200"
              >
                Use email &amp; password instead
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                placeholder={
                  mode === "register" ? "Minimum 8 characters" : undefined
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-white"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-cyan-600 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
            >
              {loading
                ? mode === "register"
                  ? "Creating Account..."
                  : "Signing In..."
                : mode === "register"
                ? "Create Account"
                : "Sign In"}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("magic");
                  setError(null);
                }}
                className="cursor-pointer text-cyan-400 hover:text-cyan-300"
              >
                ← Magic Link
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "register" ? "password" : "register");
                  setError(null);
                }}
                className="cursor-pointer text-slate-400 hover:text-slate-200"
              >
                {mode === "register"
                  ? "Already have a password? Sign In"
                  : "New user? Register with password"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <SiteLayout>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </SiteLayout>
  );
}
