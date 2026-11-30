import LegalLayout from "../components/legal/LegalLayout";
import Link from "next/link";

export const metadata = {
  title: "The GridMiles Story | Independent EV Ownership Platform",
  description: "Learn why GridMiles was created, the problems it aims to solve, and how we're building an independent platform for EV ownership, charging costs, vehicle comparisons and practical decision making.",
};

export default function AboutPage() {
  return (
    <LegalLayout title="Why GridMiles Exists">
      
      <p>
        GridMiles was created to help drivers make smarter electric vehicle
        ownership decisions.
      </p>

      <p>
        Many EV websites focus on specifications, reviews or affiliate-driven
        recommendations. GridMiles takes a different approach by focusing on
        the practical questions drivers ask every day.
      </p>

      <ul className="list-disc pl-6 space-y-2">
        <li>What will this EV cost me to run?</li>
        <li>Which tariff should I choose?</li>
        <li>Is a larger battery worth it?</li>
        <li>Which vehicle is best for towing?</li>
        <li>What are the real ownership trade-offs?</li>
      </ul>

      <p>
        Our goal is to provide independent tools, comparisons and insights
        that help drivers understand the complete ownership experience.
      </p>
<section>
  <h2 className="mb-3 text-2xl font-semibold text-white">
    What GridMiles Includes
  </h2>

  <p>
    GridMiles has grown beyond a simple EV calculator and now provides
    a growing collection of tools and resources designed to support the
    full EV ownership journey.
  </p>

  <ul className="mt-4 list-disc pl-6 space-y-2">
    <li><Link href="../vehicle-hub">
  Vehicle Hub
</Link> featuring 60+ electric vehicles from multiple manufacturers</li>
    <li>Detailed vehicle profiles with range, charging and towing data</li>
    <li>EV comparison tools</li>
    <li>Personalised vehicle recommendations</li>
    <li>Charging cost calculations</li>
    <li>UK electricity tariff analysis</li>
    <li>Independent ownership insights and decision support</li>
  </ul>

  <p className="mt-4">
    The aim is simple: give drivers the information they actually need
    when deciding which EV to buy, run and live with.
  </p>
</section>
      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Independence
        </h2>

        <p>
          GridMiles is an independent information service.
        </p>

        <p className="mt-4">
          GridMiles does not currently receive commission from vehicle
          manufacturers, energy suppliers, charge point operators or other
          third parties in exchange for recommendations displayed on the
          website.
        </p>

        <p className="mt-4">
          We believe recommendations should be based on data and user benefit,
          not affiliate payments.
        </p>
      </section>
<section>
  <h2 className="mb-3 text-2xl font-semibold text-white">
    Follow Our Progress
  </h2>

  <p>
    GridMiles is actively developed and new features are added regularly.
    We publish major updates, feature launches and vehicle database
    expansions through our development log.
  </p>

  <div className="mt-6">
    <div className="mt-6 flex flex-wrap gap-3">
  <Link
    href="/whats-new"
    className="rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
  >
    View What's New
  </Link>

  <Link
    href="/feedback"
    className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
  >
    Leave Feedback
  </Link>
</div>
  </div>
</section>
      <section>
        <h2 className="mb-3 text-2xl font-semibold text-white">
          Our Vision
        </h2>

        <p>
          Over time, GridMiles aims to combine official manufacturer data,
          charging tariffs and real-world ownership experiences to create one
          of the most useful EV ownership resources in the UK.
        </p>

        <p className="mt-4 text-cyan-400 font-medium">
          Smarter EV Ownership Decisions.
        </p>
      </section>
      <Link
  href="../about/gridmiles-story"
  className="inline-flex items-center rounded-xl bg-cyan-600 px-5 py-3 font-medium text-white hover:bg-cyan-700"
>
  Read the GridMiles Story →
</Link>
    </LegalLayout>
  );
}