"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/app/lib/supabase/client";

export default function MemberNavPill() {
  const [status, setStatus] = useState<"loading" | "guest" | "member">("loading");
  const [points, setPoints] = useState<number>(0);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function loadMember() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (!user) {
        setStatus("guest");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("points")
        .eq("id", user.id)
        .single();

      if (!mounted) return;
      setPoints(profile?.points ?? 0);
      setStatus("member");
    }

    loadMember();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadMember();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="h-8 w-20 animate-pulse rounded-full bg-slate-800/80" />
    );
  }

  if (status === "guest") {
    return (
      <Link
        href="/login"
        className="whitespace-nowrap rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
      >
        Sign In
      </Link>
    );
  }

  return (
    <Link
      href="/account"
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
    >
      <span>⚡</span>
      <span>{points.toLocaleString()} pts</span>
    </Link>
  );
}
