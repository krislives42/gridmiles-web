import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "Disclaimer | GridMiles",
  description:
    "Important information about using GridMiles and our EV ownership tools.",
};

export default function DisclaimerPage() {
  return (
    <LegalLayout title="Disclaimer">
      <p>
        GridMiles provides electric vehicle information, ownership cost
        analysis, charging cost estimates, tariff comparisons, range
        estimates, towing information and related tools for informational
        and educational purposes only.
      </p>

      <p>
        While we make every effort to keep information accurate and up to
        date, GridMiles makes no guarantees regarding the completeness,
        accuracy, reliability, suitability or availability of any
        information presented on this website.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Information Covered
        </h2>

        <p>Information shown on GridMiles may include:</p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Vehicle specifications</li>
          <li>Battery capacities</li>
          <li>Charging speeds</li>
          <li>Efficiency figures</li>
          <li>Vehicle range estimates</li>
          <li>Towing capacities</li>
          <li>Ownership costs</li>
          <li>Energy tariffs</li>
          <li>Running cost calculations</li>
          <li>Route and charging assumptions</li>
        </ul>

        <p className="mt-4">
          These values may change over time and may differ from real-world
          results.
        </p>

        <p className="mt-4">
          Actual vehicle efficiency, charging performance, energy costs,
          towing performance and ownership expenses will vary based on
          driving style, weather conditions, vehicle configuration, road
          conditions, charging infrastructure, energy tariffs and other
          factors outside our control.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Independent Verification
        </h2>

        <p>
          Before making purchasing, financial or travel decisions, users
          should independently verify information with:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>Vehicle manufacturers</li>
          <li>Vehicle retailers</li>
          <li>Energy suppliers</li>
          <li>Charge point operators</li>
          <li>Finance providers</li>
          <li>Insurance providers</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Limitation of Responsibility
        </h2>

        <p>
          GridMiles shall not be held responsible for any loss, damage,
          inconvenience or financial decision resulting from reliance on
          information published on this website.
        </p>

        <p className="mt-4">
          By using GridMiles, you acknowledge and accept this disclaimer.
        </p>
      </section>
    </LegalLayout>
  );
}