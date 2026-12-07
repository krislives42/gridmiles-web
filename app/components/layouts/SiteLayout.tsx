import Link from "next/link";
import Image from "next/image";
import MyGarageDrawer from "@/app/components/MyGarageDrawer";
import ToolsMenu from "@/app/components/ToolsMenu";
import MemberNavPill from "@/app/components/MemberNavPill";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-3">
        <header className="mb-6 border-b border-slate-800 pb-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/" className="flex shrink-0 items-center">
              <Image
                src="/GridMiles-Logo.png"
                alt="GridMiles"
                width={215}
                height={54}
                priority
                className="h-auto"
              />
            </Link>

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

                            <MyGarageDrawer />
              <MemberNavPill />

            </nav>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
