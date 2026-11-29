import LegalLayout from "../components/legal/LegalLayout";

export const metadata = {
  title: "About GridMiles",
  description: "Learn about the mission behind GridMiles.",
};

export default function AboutPage() {
  return (
    <LegalLayout title="About GridMiles">
      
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
    </LegalLayout>
  );
}