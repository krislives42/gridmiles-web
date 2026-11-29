import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Privacy Policy | GridMiles",
  description:
    "How GridMiles collects, uses and protects your information.",
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <p>
        GridMiles respects your privacy and is committed to protecting any
        personal information you provide.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Information We Collect
        </h2>

        <h3 className="mb-3 text-xl font-medium text-white">
          Analytics Information
        </h3>

        <p>
          When visiting GridMiles, we may automatically collect:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Device type</li>
          <li>Browser type</li>
          <li>Operating system</li>
          <li>Pages visited</li>
          <li>Time spent on pages</li>
          <li>Referring websites</li>
          <li>General geographic region</li>
        </ul>

        <p className="mt-4">
          This information helps us understand how the website is used and
          improve our services.
        </p>
      </section>

      <section>
        <h3 className="mb-3 text-xl font-medium text-white">
          Voluntary Information
        </h3>

        <p>
          If you contact us using a feedback form or email address, we may
          collect:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Name</li>
          <li>Email address</li>
          <li>Message content</li>
        </ul>

        <p className="mt-4">
          This information is used solely to respond to your enquiry and help
          improve GridMiles.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Analytics Services
        </h2>

        <p>GridMiles currently uses:</p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Google Analytics</li>
          <li>Microsoft Clarity</li>
        </ul>

        <p className="mt-4">
          These services may use cookies and similar technologies to understand
          website usage patterns and improve the user experience.
        </p>

        <p className="mt-4">
          GridMiles does not sell personal information to third parties.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Cookies
        </h2>

        <p>GridMiles may use cookies to:</p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Measure website performance</li>
          <li>Understand visitor behaviour</li>
          <li>Improve user experience</li>
          <li>Maintain website functionality</li>
        </ul>

        <p className="mt-4">
          You can control, restrict or delete cookies through your browser
          settings.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Data Security
        </h2>

        <p>
          Reasonable technical and organisational measures are used to protect
          information provided to GridMiles. However, no internet-based service
          can guarantee complete security.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Third-Party Links
        </h2>

        <p>
          GridMiles may provide links to third-party websites. We are not
          responsible for the privacy practices, availability or content of
          those websites.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Contact
        </h2>

        <p>
          For privacy-related enquiries, please contact:
        </p>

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