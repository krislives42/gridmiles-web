interface LegalLayoutProps {
  title: string;
  children: React.ReactNode;
}
import Link from "next/link";

export default function LegalLayout({
  title,
  children,
}: LegalLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-300">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link
  href="/"
  className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
>
  ← Back to Home
</Link>
        <p className="text-cyan-400 text-sm font-semibold tracking-wider uppercase">
          GridMiles
        </p>

        <h1 className="text-4xl md:text-5xl font-bold text-white mt-3">
          {title}
        </h1>

        <p className="text-slate-400 mt-4">
          Last updated: November 2026
        </p>

        <div className="mt-10 bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-8">
          {children}
        </div>
<div className="border-t border-slate-800 mt-8 pt-6 text-center text-sm text-slate-500">
  © 2026 GridMiles. All rights reserved.
</div>
      </div>
    </div>
  );
}