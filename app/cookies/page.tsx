import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Cookie Policy | GridMiles",
  description:
    "Information about how GridMiles uses cookies and similar technologies.",
};

export default function CookiePolicyPage() {
  return (
    <LegalLayout title="Cookie Policy">
      <p>
        This Cookie Policy explains how GridMiles uses cookies and similar
        technologies when you visit our website.
      </p>

      <p>
        By continuing to use GridMiles, you agree to the use of cookies as
        described in this policy.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          What Are Cookies?
        </h2>

        <p>
          Cookies are small text files placed on your device when you visit a
          website. They help websites function correctly, remember preferences
          and understand how visitors interact with content.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          How GridMiles Uses Cookies
        </h2>

        <p>
          GridMiles uses cookies and similar technologies to:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Measure website traffic and performance</li>
          <li>Understand how visitors use the website</li>
          <li>Identify popular tools and content</li>
          <li>Improve website functionality and user experience</li>
          <li>Diagnose technical issues and errors</li>
          <li>Support future product development</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Analytics Cookies
        </h2>

        <p>
          GridMiles currently uses analytics tools including:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Google Analytics</li>
          <li>Microsoft Clarity</li>
        </ul>

        <p className="mt-4">
          These services help us understand:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Which pages are visited most often</li>
          <li>How visitors navigate the website</li>
          <li>Approximate geographic regions of visitors</li>
          <li>Device and browser types</li>
          <li>General website performance and usability</li>
        </ul>

        <p className="mt-4">
          These analytics services do not provide GridMiles with access to your
          passwords, payment details or other sensitive information.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Third-Party Cookies
        </h2>

        <p>
          Some cookies may be placed by third-party services used by GridMiles.
          These providers may process information in accordance with their own
          privacy and cookie policies.
        </p>

        <p className="mt-4">
          We recommend reviewing the policies of any third-party services you
          interact with through the website.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Managing Cookies
        </h2>

        <p>
          Most web browsers allow you to control, block or delete cookies
          through browser settings.
        </p>

        <p className="mt-4">
          Disabling cookies may affect certain website features and
          functionality.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Changes to This Policy
        </h2>

        <p>
          GridMiles may update this Cookie Policy from time to time to reflect
          changes in legislation, technology or website functionality.
        </p>

        <p className="mt-4">
          Any updates will be published on this page with a revised update
          date.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Contact
        </h2>

        <p>
          If you have any questions about this Cookie Policy, please contact:
        </p>

        <div className="mt-4 space-y-2">
          <p>
            <a
              href="mailto:feedback@gridmiles.co.uk"
              className="text-cyan-400 hover:text-cyan-300"
            >
              feedback@gridmiles.co.uk
            </a>
          </p>

          <p>
            <a
              href="mailto:privacy@gridmiles.co.uk"
              className="text-cyan-400 hover:text-cyan-300"
            >
              privacy@gridmiles.co.uk
            </a>
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}