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
          <h3 className="mb-3 font-semibold text-white">Tools</h3>

          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link
                href="/calculator"
                className="transition hover:text-cyan-400"
              >
                Cost Calculator
              </Link>
            </li>

            <li>
              <Link
                href="/company-car-bik"
                className="transition hover:text-cyan-400"
              >
                Company Car &amp; BiK Calculator
              </Link>
            </li>

            <li>
              <Link
                href="/compare"
                className="transition hover:text-cyan-400"
              >
                Compare EVs
              </Link>
            </li>

            <li>
              <Link
                href="/route-estimator"
                className="transition hover:text-cyan-400"
              >
                Route &amp; Towing Estimator
              </Link>
            </li>

            <li>
              <Link
                href="/towing-matcher"
                className="transition hover:text-cyan-400"
              >
                Caravan Outfit Matcher
              </Link>
            </li>

            <li>
              <Link
                href="/recommend"
                className="transition hover:text-cyan-400"
              >
                Find My EV
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">Company</h3>

          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/about" className="transition hover:text-cyan-400">
                About
              </Link>
            </li>

            <li>
              <a
                href="mailto:feedback@gridmiles.co.uk"
                className="transition hover:text-cyan-400"
              >
                Contact
              </a>
            </li>
            <li>
              <Link
                href="/feedback"
                className="transition hover:text-cyan-400"
              >
                Feedback
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">Legal</h3>

          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link
                href="/privacy"
                className="transition hover:text-cyan-400"
              >
                Privacy Policy
              </Link>
            </li>

            <li>
              <Link
                href="/cookies"
                className="transition hover:text-cyan-400"
              >
                Cookie Policy
              </Link>
            </li>

            <li>
              <Link href="/terms" className="transition hover:text-cyan-400">
                Terms of Use
              </Link>
            </li>

            <li>
              <Link
                href="/disclaimer"
                className="transition hover:text-cyan-400"
              >
                Disclaimer
              </Link>
            </li>
            <li>
              <Link
                href="/whats-new"
                className="transition hover:text-cyan-400"
              >
                What&apos;s New
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
        <p>© 2026 GridMiles. All rights reserved.</p>

        <p className="mt-2">Built for UK EV drivers. No affiliate bias.</p>
      </div>
    </footer>
  );
}
