import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Terms of Use | GridMiles",
  description: "Terms governing the use of the GridMiles website.",
};

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Use">
      <p>
        By accessing or using GridMiles, you agree to these Terms of Use.
        If you do not agree with these terms, please do not use the website.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Use of the Website
        </h2>

        <p>
          GridMiles is made available for personal, non-commercial use.
        </p>

        <p className="mt-4">
          You agree not to:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Attempt to disrupt website operation</li>
          <li>Misuse or abuse website services</li>
          <li>Copy substantial portions of content without permission</li>
          <li>
            Attempt unauthorised access to systems, data or infrastructure
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Intellectual Property
        </h2>

        <p>
          Unless otherwise stated, all content on GridMiles is owned by
          GridMiles, including:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Branding</li>
          <li>Design</li>
          <li>Written content</li>
          <li>Vehicle comparison tools</li>
          <li>Ownership cost calculations</li>
          <li>Databases compiled by GridMiles</li>
          <li>Original graphics and visual assets</li>
        </ul>

        <p className="mt-4">
          All rights are reserved.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Information Accuracy
        </h2>

        <p>
          Information provided by GridMiles is supplied on an "as available"
          basis.
        </p>

        <p className="mt-4">
          We do not guarantee that information is always accurate, current,
          complete or free from error.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Limitation of Liability
        </h2>

        <p>
          To the maximum extent permitted by law, GridMiles shall not be liable
          for any direct, indirect, incidental, consequential or financial loss
          arising from use of the website or reliance on information provided.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Changes to These Terms
        </h2>

        <p>
          These Terms of Use may be updated periodically. Continued use of
          GridMiles after changes are published constitutes acceptance of the
          revised terms.
        </p>
      </section>
    </LegalLayout>
  );
}