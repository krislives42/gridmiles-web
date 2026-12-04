# GridMiles Roadmap

_Last Updated: 4 December 2026_

---

# ✅ Phase 1 - Foundations (Completed)

## Platform Setup
- Next.js 16 App Router application (`cacheComponents: true`)
- Vercel deployment
- GitHub repository
- Domain configuration (`gridmiles.co.uk`)
- Microsoft Clarity integration
- Google Search Console

## Core Features
- EV Cost Calculator
- Supabase Vehicle Database (113+ vehicles across 29 manufacturers)
- Tariff Comparison Engine
- Annual Savings Cards

---

# ✅ Phase 2 - Research & Comparison (Completed)

## Vehicle Intelligence
- Vehicle Hub
- Dynamic Vehicle Profiles
- Search Functionality
- Manufacturer Filtering
- Body Type Filtering
- Range Filtering
- Towing Filtering
- Budget Filtering
- Vehicle Sorting

## Comparison
- Side-by-side vehicle comparison
- Real-world specification comparison
- Charging comparison
- Annual running cost comparison
- Redesigned separate vehicle journey result cards (mobile & desktop)

## Recommendations
- Recommend tool
- Requirements-based scoring
- Ownership-focused recommendations

---

# ✅ Phase 3 - Community & Feedback (Completed)

## Feedback Platform
- Feedback page
- Supabase integration
- Resend email notifications
- Community feature requests
- Bug reporting
- Vehicle data corrections

## Site Trust & Documentation
- Privacy Policy
- Cookie Policy
- Terms & Conditions
- Disclaimer
- About GridMiles
- GridMiles Story
- What's New

---

# ✅ Phase 4 - Content, SEO & Social Growth (Completed)

## Buying Guides
- Best EVs for Towing
- Electric Cars with 200+ Mile Real-World Range
- Cheapest Electric Cars to Run
- Fastest Charging Electric Cars
- Best Family Electric Cars

## SEO & Social Sharing
- Dynamic Manufacturer Pages (`/manufacturers/[make]`)
- Dynamic `sitemap.ts` backed by Supabase
- Automated dynamic OpenGraph social share cards (`/vehicles/[slug]/opengraph-image`) with live community efficiency & towing stats

---

# 🚧 Phase 5 - Towing & Caravan Intelligence (Mostly Complete)

## Completed
- ✅ Towing range loss estimates (caravan, utility trailer, roof box)
- ✅ Ladened trailer/caravan weight modelling (`300 kg` – `2,500 kg`)
- ✅ UK plated braked tow-limit compliance alerts
- ✅ Dedicated Caravan & EV Journey Planner (`/route-estimator`)
- ✅ En-route rapid charging stop & dwell-time estimation
- ✅ UK rapid charging network pricing tiers (Tesla Open-to-All, Sainsbury's, Gridserve, InstaVolt/Osprey)

## Remaining
- [ ] Expanded towing database specs (noseweight limits, payload, Gross Train Weight / GTW)
- [ ] Caravan outfit matching / 85% kerbweight guidance indicator
- [ ] EV tow-vehicle specific ranking score

---

# 🚧 Phase 6 - Community Intelligence (In Progress)

## Completed
- ✅ User-submitted real-world efficiency figures (`mi/kWh`)
- ✅ Scenario tagging (`solo`, `caravan`, `trailer`, `roof_box`) & towed weight capture
- ✅ UK weather tagging (`mild`, `wet_windy`, `cold`) & trip distance logging
- ✅ IQR statistical outlier filtering & live cache invalidation
- ✅ Inline post-trip efficiency submission inside Route Estimator

## Remaining
- [ ] Vehicle & range confidence badges based on sample size thresholds
- [ ] Charging curve / real-world rapid charger reliability notes
- [ ] Community leaderboard / most-logged UK EVs widget

---

# 🚀 Phase 7 - Accounts & Personalisation (Planned)

## User Profiles
- [ ] Saved vehicles
- [ ] Saved comparisons
- [ ] Saved route & caravan presets

## Personalisation
- [ ] Favourite vehicles
- [ ] Vehicle watchlists
- [ ] Personal EV garage dashboard

---

# 🚀 Phase 8 - Advanced Ownership & Mapping (Planned)

## Advanced Routing
- [ ] Postcode-to-postcode UK route distance lookup & map preview
- [ ] Drive-through / caravan-friendly rapid hub directory filter

## Ownership Insights
- [ ] Long-term total cost of ownership (TCO) & depreciation modelling
- [ ] Company car BiK & salary sacrifice tax calculator
- [ ] Battery degradation estimates by mileage & age

---

# 💡 Future Ideas

These are intentionally lower priority.

- Mobile app / PWA home-screen install prompt
- Community forums / owner Q&A
- Dealer & lease deal integrations
- EV insurance group & running-cost comparisons
- Home charger & V2L / V2H hardware guides
