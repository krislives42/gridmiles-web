import LegalLayout from "../../components/legal/LegalLayout";
import Link from "next/link";
export const metadata = {
  title: "The GridMiles Story",
  description: "Why GridMiles exists and where it's heading.",
};

export default function GridMilesStoryPage() {
  return (
    <LegalLayout title="The GridMiles Story">
      <p>
        GridMiles started with a simple frustration.
      </p>

      <p>
        When researching electric vehicles, there was no shortage of
        information. Manufacturer websites published specifications.
        Journalists produced reviews. YouTube channels offered road tests.
        Forums discussed real-world experiences.
      </p>

      <p>
        Yet the questions many drivers actually wanted answered often
        remained surprisingly difficult to solve.
      </p>

      <ul className="list-disc pl-6 space-y-2">
        <li>What will this EV really cost me to run?</li>
        <li>Which charging tariff should I choose?</li>
        <li>How much difference does battery size actually make?</li>
        <li>Which vehicles can tow my caravan?</li>
        <li>What compromises am I making by choosing one EV over another?</li>
        <li>Which vehicle is genuinely the best fit for my lifestyle?</li>
      </ul>

      <p>
        Finding those answers often meant jumping between multiple
        websites, spreadsheets, forums and reviews before finally
        arriving at a decision.
      </p>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          A Practical Beginning
        </h2>

        <p>
          GridMiles began life as a simple charging cost calculator.
        </p>

        <p className="mt-4">
          The original goal was straightforward: help EV owners compare
          electricity tariffs and understand the real-world cost of
          charging at home.
        </p>

        <p className="mt-4">
          As the project evolved, it became clear that charging costs
          were just one part of a much bigger ownership story.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          From Calculator to Platform
        </h2>

        <p>
          Every new feature came from a practical ownership question.
        </p>

        <p className="mt-4">
          Drivers wanted to compare vehicles. So {" "}<Link
  href="/compare"
  className="font-medium text-cyan-400 hover:text-cyan-300"
>
  comparison tools
</Link>{" "} were
          added.
        </p>

        <p className="mt-4">
          Drivers wanted help finding the right EV. So recommendation
          tools were introduced.
        </p>

        <p className="mt-4">
          Drivers wanted a better way to research vehicles. So the 
          {" "}<Link
  href="/vehicle-hub"
  className="font-medium text-cyan-400 hover:text-cyan-300"
>
  Vehicle Hub
</Link>{" "} was created, bringing together real-world range,
          charging performance, towing capability, pricing and ownership
          data in one place.
        </p>

        <p className="mt-4">
          Today, GridMiles provides vehicle research, ownership tools,
          comparisons, recommendations and charging insights built around
          the questions drivers actually ask.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Built Around Real Ownership
        </h2>

        <p>
          GridMiles is designed around real-world EV ownership rather
          than brochure headlines.
        </p>

        <p className="mt-4">
          Topics such as charging costs, towing, long-distance travel,
          practicality and ownership trade-offs matter just as much as
          acceleration figures and official range claims.
        </p>

        <p className="mt-4">
          As both EV ownership and towing become more common, practical
          decision-making becomes increasingly important. GridMiles aims
          to help bridge that gap.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Independent by Design
        </h2>

        <p>
          GridMiles is being built with a simple philosophy:
          recommendations should be driven by data and usefulness, not
          affiliate commissions.
        </p>

        <p className="mt-4">
          Vehicles should be recommended because they fit a driver's
          requirements. Tariffs should be highlighted because they make
          sense financially. Insights should help drivers make informed
          decisions rather than push them towards a specific outcome.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Where We Are Today
        </h2>

        <p>
          GridMiles has grown quickly into a platform that includes:
        </p>

        <ul className="mt-4 list-disc pl-6 space-y-2">
          <li>A growing EV vehicle database</li>
          <li>Vehicle Hub search and filtering tools</li>
          <li>Detailed vehicle profiles</li>
          <li><Link
  href="/compare"
  className="font-medium text-cyan-400 hover:text-cyan-300"
>
EV comparison tools
</Link></li>
          <li><Link href="/recommend" className="font-medium text-cyan-400 hover:text-cyan-300">Vehicle recommendations</Link></li>
          <li>Charging cost calculations</li>
          <li>UK tariff analysis</li>
          <li>Community feedback and feature suggestions</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          The Road Ahead
        </h2>

        <p>
          The long-term vision is to build one of the most useful
          independent EV ownership resources available.
        </p>

        <p className="mt-4">
          Future development will continue to focus on practical
          ownership decisions, deeper vehicle insights, towing and
          caravanning considerations, charging analysis and community-led
          improvements.
        </p>

        <p className="mt-4">
          GridMiles is still early in its journey.
        </p>

        <p className="mt-4 text-cyan-400 font-medium">
          But the goal remains exactly the same as it was on day one:
          help people make smarter EV ownership decisions.
        </p>
      </section>
    </LegalLayout>
  );
}