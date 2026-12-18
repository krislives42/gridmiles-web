import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Privacy Policy | GridMiles",
  description:
    "How GridMiles collects, uses and protects your information under UK data protection law.",
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <p className="text-sm text-slate-400">Last updated: December 2026</p>

      <p>
        GridMiles respects your privacy and is committed to protecting any
        personal information you provide. This policy explains what data we
        collect, how we use it, and your rights under the UK General Data
        Protection Regulation (UK GDPR) and the Data (Use and Access) Act 2025.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Information We Collect
        </h2>

        <h3 className="mb-3 text-xl font-medium text-white">
          Accounts &amp; Saved Garage Preferences
        </h3>
        <p>
          If you create an account on GridMiles (powered by Supabase Auth), we
          collect:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Email address and authentication credentials</li>
          <li>
            Saved garage preferences (such as your primary vehicle, home tariff,
            and default towing scenario)
          </li>
        </ul>

        <h3 className="mb-3 mt-6 text-xl font-medium text-white">
          Community Efficiency Logs
        </h3>
        <p>
          When you submit a real-world efficiency log, we record the vehicle,
          efficiency figure, scenario, weather conditions, and optional distance
          or towed weight. Submissions displayed publicly are aggregated and
          anonymised.
        </p>

        <h3 className="mb-3 mt-6 text-xl font-medium text-white">
          Outbound Link &amp; Click Logs
        </h3>
        <p>
          When you click an outbound link to view an energy tariff or home
          charger via our redirect routes (<code>/api/go/...</code>), we log
          anonymous click-intent data (tariff or charger ID, source page, and
          timestamp) to understand which tools and comparisons are most useful
          and to manage partner links.
        </p>

        <h3 className="mb-3 mt-6 text-xl font-medium text-white">
          Analytics Information
        </h3>
        <p>
          When visiting GridMiles, analytics tools may automatically collect:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Device type, browser type, and operating system</li>
          <li>Pages visited, time spent on pages, and referring websites</li>
          <li>General geographic region</li>
        </ul>

        <h3 className="mb-3 mt-6 text-xl font-medium text-white">
          Voluntary Information
        </h3>
        <p>
          If you contact us using a feedback form or email address, we collect
          your name, email address, and message content solely to respond to
          your enquiry and improve GridMiles.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Lawful Basis for Processing
        </h2>
        <p>We process personal data under the following lawful bases:</p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>
            <strong>Contract:</strong> to provide account features and saved
            garage preferences you request.
          </li>
          <li>
            <strong>Legitimate interests:</strong> to maintain site security,
            aggregate anonymised community data, and measure tool performance.
          </li>
          <li>
            <strong>Consent:</strong> where required for non-essential analytics
            cookies.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Analytics &amp; Service Providers
        </h2>
        <p>GridMiles uses trusted third-party providers, including:</p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Supabase (database and authentication)</li>
          <li>Google Analytics (website analytics)</li>
          <li>Microsoft Clarity (usability and performance analytics)</li>
        </ul>
        <p className="mt-4">
          GridMiles does not sell personal information to third parties.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Your Data Protection Rights
        </h2>
        <p>Under UK data protection law, you have the right to:</p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Request access to the personal data we hold about you</li>
          <li>Request correction of inaccurate or incomplete data</li>
          <li>Request deletion of your account and personal data</li>
          <li>Object to or restrict certain types of processing</li>
          <li>Withdraw consent where processing is based on consent</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Data Protection Complaints
        </h2>
        <p>
          If you have a concern or complaint about how GridMiles handles your
          personal data, please contact us first at{" "}
          <a
            href="mailto:privacy@gridmiles.co.uk"
            className="text-cyan-400 hover:text-cyan-300"
          >
            privacy@gridmiles.co.uk
          </a>
          . We will acknowledge your complaint within 30 days and investigate
          it without undue delay.
        </p>
        <p className="mt-4">
          You also have the right to lodge a complaint with the UK Information
          Commissioner&apos;s Office (ICO) at{" "}
          <a
            href="https://ico.org.uk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300"
          >
            ico.org.uk
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Data Security &amp; Third-Party Links
        </h2>
        <p>
          Reasonable technical and organisational measures are used to protect
          information provided to GridMiles. However, no internet-based service
          can guarantee complete security. GridMiles also links to third-party
          websites (such as energy suppliers and charger installers); we are not
          responsible for their privacy practices or content.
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
