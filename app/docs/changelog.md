# GridMiles Changelog

All notable changes to GridMiles will be documented here.

## 2026-12-04 - Route & Towing Estimator, Rapid Charging Networks & Dynamic Social Cards

### Added
- **Route & Caravan Towing Estimator (`/route-estimator`):**
  - Launched dedicated single-vehicle trip and towing planner with shareable URL query parameter syncing (`?vehicle=`, `?scenario=`, `?weight=`, `?miles=`, `?weather=`).
  - Added load & aerodynamic profile presets: Solo Driving, Roof Box / Bikes, Box / Utility Trailer, and Touring Caravan with interactive laden weight slider (`300 kg` – `2,500 kg`).
  - Added UK weather impact modelling (`Mild & Dry`, `Wet & Windy`, `Cold / Winter`), departure SOC selection, and arrival battery reserve buffer controls.
  - Added automatic UK braked towing limit alerts and non-homologated vehicle warnings.
  - Added `Route & Tow` link to global header, footer, and `sitemap.ts`.
- **UK Rapid Charging Network Pricing (`app/lib/chargingNetworks.ts`):**
  - Added en-route rapid charging cost modelling across 5 UK pricing tiers: Tesla Supercharger Open-to-All (`56p/kWh`), Sainsbury's Smart Charge (`75p/kWh`), Gridserve Electric Highway (`79p/kWh`), InstaVolt / Osprey (`85p/kWh`), and Custom p/kWh input.
  - Added estimated rapid charging dwell times based on vehicle peak DC charging speed.
- **Expanded Community Efficiency Telemetry & Caching (`app/lib/efficiency.ts`, `app/actions/efficiency.ts`):**
  - Expanded `efficiency_submissions` schema with `scenario`, `towed_weight_kg`, `weather`, and `distance_miles`.
  - Added interquartile range (IQR) statistical outlier filtering and scenario/weather breakdowns on vehicle profiles.
  - Added inline post-trip **Log Actual Efficiency** form inside the Route Estimator powered by `submitEfficiencyAction` with instant `revalidateTag("efficiency", "max")` cache invalidation.
- **Dynamic Social Share Cards (`app/vehicles/[slug]/opengraph-image.tsx`):**
  - Added automated `1200x630` PNG OpenGraph image generation for every vehicle page featuring the GridMiles logo, live community solo/towing efficiency, real-world range, peak DC charging speed, and plated braked tow limit.

### Improved
- **Compare Tool (`/compare`):**
  - Upgraded the Journey Analysis section to use the shared dual-vehicle `RouteEstimator` component with full load-profile, weather, and UK rapid network support.
  - Resolved mobile journey comparison layout by rendering distinct vehicle result cards with arrival SOC progress bars and tow-limit alerts.

---

## 2026-12-03 - Full Supabase Migration & Next.js 16 Caching

### Changed
- Migrated Vehicle Hub from static `app/data` vehicles to Supabase.
- Created shared vehicle data layer in `app/lib/vehicles.ts` with `"use cache"`, `cacheLife("hours")`, and `cacheTag("vehicles")`.
- Added vehicle mapping utilities for database to `Vehicle` type conversion.
- Introduced public Supabase client for read-only website queries.
- Migrated dynamic vehicle pages, metadata generation, and Calculator page to load from Supabase.
- Restored vehicle breadcrumb/back navigation using component props instead of `useSearchParams`.
- Updated vehicle similarity recommendations to use database records.
- Enabled newly imported vehicles to appear automatically in Vehicle Hub, Calculator, and Vehicle Pages without code changes.
- Resolved Next.js 16 `cacheComponents` build issues by wrapping route parameter access in `Suspense` boundaries.

---

## 2026-12-02

### Added

🏗️ Platform & SEO Improvements
- Added dedicated manufacturer pages for all EV brands in the GridMiles database.
- Introduced manufacturer-to-vehicle and vehicle-to-manufacturer navigation.
- Improved site-wide SEO metadata across key tools and vehicle profiles.
- Added dynamic metadata generation for vehicle pages.
- Introduced a unified GridMiles header and navigation experience.
- Standardised branding and page layouts across Vehicle Hub, Compare, Calculator and Find My EV.
- Improved internal linking and overall site architecture.
- Refreshed homepage structure to better guide users through GridMiles tools and features.

---

## 2026-12-01

### Added
- Manufacturer and model selection in the EV calculator.
- Custom efficiency override for vehicle calculations.
- Community efficiency sharing via Supabase.
- Anonymous efficiency contribution dataset.
- Success confirmation after submitting efficiency data.
- 60+ new vehicle entries across multiple manufacturers.

### Improved
- Vehicle selection experience now scales to 100+ vehicles.
- Calculator layout and alignment improvements.
- Consistent sizing of calculator controls.
- Vehicle dropdowns now sorted alphabetically.
- Vehicle catalogue expanded to 113 vehicles across 29 manufacturers.

### Data
- Real-world efficiency dataset collection started.
- First community efficiency submissions recorded.

---

## 2026-11-30 - Vehicle Hub & Community Feedback (v0.4)

### Added

#### Vehicle Hub
- Introduced Vehicle Hub as a core GridMiles feature
- Added search across all vehicles
- Added manufacturer filtering
- Added body type filtering
- Added real-world range filtering
- Added towing capacity filtering
- Added budget slider
- Added vehicle sorting by:
  - Price
  - Range
  - Towing Capacity
  - Charging Speed
  - Efficiency

#### Vehicle Database
- Expanded vehicle database from 17 to 63 vehicles
- Expanded manufacturer coverage to 15 brands:
  - Audi
  - BMW
  - BYD
  - Ford
  - Hyundai
  - Kia
  - MG
  - Mercedes-Benz
  - Peugeot
  - Polestar
  - Renault
  - Skoda
  - Tesla
  - Volkswagen
  - Volvo

#### Vehicle Profiles
- Added contextual navigation
- Added related vehicle recommendations
- Added dynamic profile generation
- Expanded specification coverage

#### Feedback Platform
- Added Feedback page
- Added community feedback collection
- Added Supabase integration
- Added feedback database
- Added Resend email notifications
- Added Early Access feedback banner

#### Homepage
- Added Vehicle Hub CTA
- Added Vehicle and Manufacturer statistics
- Updated platform messaging
- Added custom GridMiles favicon

#### SEO
- Expanded sitemap coverage
- Added indexing for vehicle pages
- Increased discoverable pages from 9 to 38+
- Improved internal linking

---

## 2026-11-29 - Platform Foundations (v0.3)

### Added

#### Legal & Trust
- Privacy Policy
- Cookie Policy
- Terms & Conditions
- Disclaimer
- About Page

#### Documentation
- Added What's New page
- Added public development log
- Added legal footer navigation

#### Platform Structure
- Introduced LegalLayout component
- Improved site-wide navigation
- Added consistent footer structure

### Improved

- General site trust signals
- Public-facing compliance information
- Footer navigation structure

---

## 2026-11-27 - Initial Release (v0.2)

### Added

#### EV Calculator
- Home charging cost calculator
- EV electricity tariff comparison
- Cost comparison engine
- Estimated annual savings calculations

#### Vehicle Database
- Initial vehicle library
- Core vehicle specifications
- Battery size and range data
- Charging performance data

#### Tariff Engine
- UK EV tariff database
- Home charging calculations
- Smart tariff support
- Off-peak charging analysis

#### Recommendation Engine
- Personalised vehicle recommendations
- Vehicle suitability scoring
- Ownership-focused recommendations

#### Compare Tool
- Side-by-side vehicle comparisons
- Charging comparisons
- Cost comparisons
- Range comparisons

### Added Infrastructure
- Next.js application setup
- GitHub repository
- Vercel deployment
- GridMiles domain configuration
- Analytics integration
- Google Search Console
