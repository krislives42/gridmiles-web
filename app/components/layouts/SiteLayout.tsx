import Link from "next/link";
import Image from "next/image";
import MyGarageDrawer from "@/app/components/MyGarageDrawer";
import ToolsMenu from "@/app/components/ToolsMenu";
import MemberNavPill from "@/app/components/MemberNavPill";

type SiteLayoutVariant = "consumer" | "business";

const BUSINESS_NAV = [
  { label: "Overview", href: "/business" },
  { label: "Demo", href: "/business/demo" },
  { label: "BiK Desk", href: "/business/demo?tab=bik" },
  { label: "Tow Check", href: "/business/demo?tab=tow&preset=tow" },
  { label: "Pilot", href: "/business#enquiry" },
];

export default function SiteLayout({
  children,
  variant = "consumer",
}: {
  children: React.ReactNode;
  variant?: SiteLayoutVariant;
}) {
  const isBusiness = variant === "business";

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-3">
        <header className="mb-6 border-b border-slate-800 pb-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <Link
                href={isBusiness ? "/business" : "/"}
                className="flex shrink-0 items-center"
              >
                <Image
                  src="/GridMiles-Logo.png"
                  alt="GridMiles"
                  width={215}
                  height={54}
                  priority
                  className="h-auto"
                />
              </Link>

              {isBusiness && (
                <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-300">
                  Business
                </span>
              )}
            </div>

            {isBusiness ? (
              <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
                {BUSINESS_NAV.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="whitespace-nowrap text-slate-300 transition hover:text-teal-300"
                  >
                    {item.label}
                  </Link>
                ))}

                <Link
                  href="/"
                  className="whitespace-nowrap rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-700 hover:text-white"
                >
                  ← Driver Site
                </Link>
              </nav>
            ) : (
              <nav className="flex flex-wrap items-center gap-6 text-sm font-medium">
                <Link
                  href="/vehicle-hub"
                  className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
                >
                  Vehicle Hub
                </Link>

                <Link
                  href="/compare"
                  className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
                >
                  Compare
                </Link>

                <ToolsMenu />

                <Link
                  href="/recommend"
                  className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
                >
                  Find My EV
                </Link>

                <Link
                  href="/guide"
                  className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
                >
                  Guides
                </Link>
                <Link
  href="/business"
  className="whitespace-nowrap text-xs font-medium text-slate-400 transition hover:text-teal-300"
>
  For Business
</Link>

                <MyGarageDrawer />
                <MemberNavPill />
              </nav>
            )}
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
