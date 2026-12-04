import Link from "next/link";
import Image from "next/image";
import MyGarageDrawer from "@/app/components/MyGarageDrawer";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-3">
        <header className="mb-4 border-b border-slate-800 pb-1">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/" className="flex items-center">
              <Image
                src="/GridMiles-Logo.png"
                alt="GridMiles"
                width={260}
                height={65}
                priority
                className="h-auto"
              />
            </Link>

            <nav className="flex flex-wrap items-center gap-5 text-sm">
              <Link
                href="/vehicle-hub"
                className="text-slate-300 transition hover:text-cyan-400"
              >
                Vehicle Hub
              </Link>

              <Link
                href="/compare"
                className="text-slate-300 transition hover:text-cyan-400"
              >
                Compare EVs
              </Link>

              <Link
                href="/route-estimator"
                className="text-slate-300 transition hover:text-cyan-400"
              >
                Route &amp; Tow
              </Link>

              <Link
                href="/calculator"
                className="text-slate-300 transition hover:text-cyan-400"
              >
                Calculator
              </Link>

              <Link
                href="/recommend"
                className="text-slate-300 transition hover:text-cyan-400"
              >
                Find My EV
              </Link>

              <Link
                href="/guide"
                className="text-slate-300 transition hover:text-cyan-400"
              >
                Guides
              </Link>

              <MyGarageDrawer />

              <Link
                href="/feedback"
                className="rounded-lg bg-cyan-600 px-3 py-2 text-white transition hover:bg-cyan-700"
              >
                Feedback
              </Link>
            </nav>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
