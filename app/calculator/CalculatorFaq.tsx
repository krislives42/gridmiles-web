const FAQ_ITEMS = [
  {
    question: "How much does it cost to run an EV in the UK?",
    answer:
      "At 9,000 miles a year in a typical EV averaging 3.8–4.0 mi/kWh, charging at home on a smart overnight tariff (around 6.5p–7p/kWh) costs roughly £150–£170 per year—about 1.7p to 2p per mile. For comparison, a 45 mpg petrol car at £1.42/L costs around £1,290 per year (~14.3p per mile).",
  },
  {
    question: "How much does it cost to run an EV on my current tariff?",
    answer:
      "Switch the calculator above to 'Tariff Renewal / Existing EV' and enter your day rate, night rate, and standing charge. You can also toggle on non-EV household electricity to see whether a cheap overnight rate actually outweighs a higher daytime rate or standing charge.",
  },
  {
    question: "What are the actual EV running costs people forget?",
    answer:
      "Two things catch new drivers out: public rapid charging (often 65p–79p/kWh compared with ~7p/kWh at home) and the upfront cost of a 7kW home charger (typically £800–£1,200 installed). If you rent, live in a flat, own via shared ownership, or use an on-street cross-pavement gully, you may qualify for up to £500 off through the UK EV Chargepoint Grant.",
  },
  {
    question: "Is it cheaper to use Tesla Superchargers than other rapid chargers?",
    answer:
      "If you drive a Tesla, yes—you automatically get member Supercharger pricing without paying the £8.99/month membership fee. Select any Tesla model in the calculator above and the public charging preset automatically adjusts to reflect member pricing.",
  },
];

export default function CalculatorFaq() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section
      aria-labelledby="ev-running-costs-faq"
      className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="mb-6">
        <h2
          id="ev-running-costs-faq"
          className="text-2xl font-bold text-white"
        >
          Actual UK EV Running Costs: Common Questions
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Quick answers on real-world electricity costs, tariffs, and home
          charging setup.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FAQ_ITEMS.map((item) => (
          <div
            key={item.question}
            className="rounded-xl border border-slate-800 bg-slate-950 p-5"
          >
            <h3 className="text-sm font-semibold text-cyan-400">
              {item.question}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
