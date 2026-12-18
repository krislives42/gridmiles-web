import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Disclaimer | GridMiles",
  description:
    "Important information about using GridMiles, our EV ownership tools, grant estimates and affiliate links.",
};

export default function DisclaimerPage() {
  return (
    <LegalLayout title="Disclaimer">
      <p className="text-sm text-slate-400">Last updated: December 2026</p>

      <p>
        GridMiles provides electric vehicle information, ownership cost
        analysis, charging cost estimates, tariff comparisons, range estimates,
        towing information and related tools for informational and educational
        purposes only.
      </p>

      <p>
        While we make every effort to keep information accurate and up to date,
        GridMiles makes no guarantees regarding the completeness, accuracy,
        reliability, suitability or availability of any information presented on
        this website.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Information Covered
        </h2>

        <p>Information shown on GridMiles may include:</p>

        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Vehicle specifications, battery capacities and charging speeds</li>
          <li>Efficiency figures and vehicle range estimates</li>
          <li>Towing capacities and route planning assumptions</li>
          <li>Ownership costs, energy tariffs and running cost calculations</li>
          <li>Government grant estimates and eligibility indicators</li>
          <li>Community-submitted real-world efficiency averages</li>
        </ul>

        <p className="mt-4">
          Actual vehicle efficiency, charging performance, energy costs, towing
          performance and ownership expenses vary based on driving style,
          weather conditions, vehicle configuration, road conditions, charging
          infrastructure, energy tariffs and other factors outside our control.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Affiliate &amp; Partner Disclosure
        </h2>
        <p>
          Some outbound links to UK energy suppliers, charge point installers,
          or partner websites may be affiliate links. If you click an affiliate
          link and sign up or make a purchase, GridMiles may earn a commission
          at no extra cost to you.
        </p>
        <p className="mt-4">
          Calculator rankings and recommendations are strictly cost-driven based
          on the inputs you provide; suppliers and installers cannot pay to
          boost their ranking.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          UK EV Grant &amp; Community Data Notes
        </h2>
        <p>
          Estimates for the UK EV Chargepoint Grant (up to £500 for eligible
          renters, flat owners, and households with on-street cross-pavement
          charging gullies through 31 March 2027) are provided as a guide only.
          Final eligibility and funding are determined solely by the Office for
          Zero Emission Vehicles (OZEV) and your approved installer.
        </p>
        <p className="mt-4">
          Community efficiency figures displayed on GridMiles are aggregated
          from user-submitted real-world logs. While we filter outliers, they
          represent driver experiences rather than controlled laboratory test
          results.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Independent Verification
        </h2>

        <p>
          Before making purchasing, financial, installation or travel decisions,
          users should independently verify information with:
        </p>

        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>Vehicle manufacturers and retailers</li>
          <li>Energy suppliers and charge point operators</li>
          <li>OZEV-approved installers and local authorities</li>
          <li>Finance and insurance providers</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Limitation of Responsibility
        </h2>

        <p>
          GridMiles shall not be held responsible for any loss, damage,
          inconvenience or financial decision resulting from reliance on
          information published on this website. By using GridMiles, you
          acknowledge and accept this disclaimer.
        </p>
      </section>
    </LegalLayout>
  );
}
