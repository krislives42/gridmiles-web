import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Terms of Use | GridMiles",
  description: "Terms governing the use of the GridMiles website.",
};

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Use">
      <p className="text-sm text-slate-400">Last updated: December 2026</p>

      <p>
        By accessing or using GridMiles, you agree to these Terms of Use. If you
        do not agree with these terms, please do not use the website.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Use of the Website
        </h2>

        <p>GridMiles is made available for personal, non-commercial use.</p>

        <p className="mt-4">You agree not to:</p>

        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Attempt to disrupt website operation</li>
          <li>Misuse or abuse website services or calculators</li>
          <li>
            Copy, scrape, or redistribute substantial portions of content or
            database records without permission
          </li>
          <li>
            Attempt unauthorised access to systems, accounts, data or
            infrastructure
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          User-Submitted Content
        </h2>
        <p>
          If you submit real-world efficiency logs, feedback, or other content
          to GridMiles, you confirm that the information is genuine to the best
          of your knowledge and grant GridMiles a non-exclusive, royalty-free
          licence to store, moderate, aggregate, and display that data in
          anonymised form across the platform.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Intellectual Property
        </h2>

        <p>
          Unless otherwise stated, all content on GridMiles is owned by
          GridMiles, including:
        </p>

        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Branding, design and written content</li>
          <li>Vehicle comparison tools and ownership cost calculations</li>
          <li>Databases compiled by GridMiles</li>
          <li>Original graphics, social share cards and visual assets</li>
        </ul>

        <p className="mt-4">All rights are reserved.</p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Information Accuracy &amp; Limitation of Liability
        </h2>

        <p>
          Information provided by GridMiles is supplied on an &ldquo;as
          available&rdquo; basis. We do not guarantee that information is always
          accurate, current, complete or free from error.
        </p>
        <p className="mt-4">
          To the maximum extent permitted by law, GridMiles shall not be liable
          for any direct, indirect, incidental, consequential or financial loss
          arising from use of the website or reliance on information provided.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Governing Law &amp; Changes
        </h2>

        <p>
          These Terms of Use are governed by and construed in accordance with
          the laws of England and Wales. They may be updated periodically, and
          continued use of GridMiles after changes are published constitutes
          acceptance of the revised terms.
        </p>
      </section>
    </LegalLayout>
  );
}
