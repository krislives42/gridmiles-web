import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Cookie Policy | GridMiles",
  description:
    "Information about how GridMiles uses cookies and similar technologies.",
};

export default function CookiePolicyPage() {
  return (
    <LegalLayout title="Cookie Policy">
      <p className="text-sm text-slate-400">Last updated: December 2026</p>

      <p>
        This Cookie Policy explains how GridMiles uses cookies and similar
        technologies when you visit our website.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          What Are Cookies?
        </h2>
        <p>
          Cookies are small text files placed on your device when you visit a
          website. They help websites function correctly, keep you signed in,
          remember preferences, and understand how visitors interact with
          content.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Strictly Necessary Cookies
        </h2>
        <p>
          Some cookies are essential for GridMiles to function properly—for
          example, session cookies set by Supabase Auth to keep you signed into
          your account and load your saved garage settings. These do not require
          consent and cannot be disabled within the site.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Analytics Cookies
        </h2>
        <p>
          Where permitted, GridMiles uses analytics tools to understand site
          performance and improve our calculators:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Google Analytics</li>
          <li>Microsoft Clarity</li>
        </ul>
        <p className="mt-4">
          These services help us understand which pages and tools are used most
          often, approximate geographic regions, and device/browser types. They
          do not give GridMiles access to your passwords or payment details.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Outbound &amp; Affiliate Partner Cookies
        </h2>
        <p>
          When you click an outbound link on GridMiles to visit an energy
          supplier, charge point installer, or partner (via our{" "}
          <code>/api/go/...</code> redirect links), that third-party website may
          set its own cookies on their domain to track referrals, commissions,
          or site functionality. Those cookies are governed by the partner&apos;s
          own privacy and cookie policies.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Managing Cookies
        </h2>
        <p>
          You can control, block, or delete cookies at any time through your
          browser settings. Please note that disabling strictly necessary
          cookies may prevent account sign-in or saved garage features from
          working properly.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Changes to This Policy
        </h2>
        <p>
          GridMiles may update this Cookie Policy from time to time to reflect
          changes in UK legislation, technology, or website functionality. Any
          updates will be published on this page with a revised update date.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">Contact</h2>
        <div className="mt-4 space-y-2">
          <p>
            <a
              href="mailto:privacy@gridmiles.co.uk"
              className="text-cyan-400 hover:text-cyan-300"
            >
              privacy@gridmiles.co.uk
            </a>
          </p>
          <p>
            <a
              href="mailto:feedback@gridmiles.co.uk"
              className="text-cyan-400 hover:text-cyan-300"
            >
              feedback@gridmiles.co.uk
            </a>
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}
