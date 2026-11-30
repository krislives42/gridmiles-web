// components/layouts/SiteFooter.tsx

import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-800 pt-10">
      <div className="grid gap-10 md:grid-cols-4">
        <div>
          <h3 className="mb-3 text-sm font-semibold tracking-wider text-cyan-400">
            GRIDMILES
          </h3>

          <p className="text-sm text-slate-400">
            Independent EV ownership tools, comparisons and insights for UK
            drivers.
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">
            Tools
          </h3>

          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link
                href="/calculator"
                className="hover:text-cyan-400 transition"
              >
                Cost Calculator
              </Link>
            </li>

            <li>
              <Link
                href="/compare"
                className="hover:text-cyan-400 transition"
              >
                Compare EVs
              </Link>
            </li>

            <li>
              <Link
                href="/recommend"
                className="hover:text-cyan-400 transition"
              >
                Find My EV
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">
            Company
          </h3>

          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link
                href="/about"
                className="hover:text-cyan-400 transition"
              >
                About
              </Link>
            </li>

            <li>
              <a
                href="mailto:feedback@gridmiles.co.uk"
                className="hover:text-cyan-400 transition"
              >
                Contact
              </a>
            </li>
             <li>
              <Link
                href="/feedback"
                className="hover:text-cyan-400 transition"
              >
                Feedback
              </Link>
            </li>
          </ul>
          
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">
            Legal
          </h3>

          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link
                href="/privacy"
                className="hover:text-cyan-400 transition"
              >
                Privacy Policy
              </Link>
            </li>

            <li>
              <Link
                href="/cookies"
                className="hover:text-cyan-400 transition"
              >
                Cookie Policy
              </Link>
            </li>

            <li>
              <Link
                href="/terms"
                className="hover:text-cyan-400 transition"
              >
                Terms of Use
              </Link>
            </li>

            <li>
              <Link
                href="/disclaimer"
                className="hover:text-cyan-400 transition"
              >
                Disclaimer
              </Link>
            </li>
            <li>
  <Link
    href="/whats-new"
    className="hover:text-cyan-400 transition"
  >
    What's New
  </Link>
</li>
          </ul>
          
        </div>
      </div>

      <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
        <p>© 2026 GridMiles. All rights reserved.</p>

        <p className="mt-2">
          Built for UK EV drivers. No affiliate bias.
        </p>
      </div>
    </footer>
  );
}