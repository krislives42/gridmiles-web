# GridMiles — AI Handoff & Project Context

## Developer Profile & Coding Preferences
- **Developer:** Kris (relaxed UK terminology like "mate" is welcome). Experienced Power Apps developer; building fluency in React, TypeScript, Next.js, Supabase, and Vercel.
- **Coding Style:** Always provide **complete replacement files** rather than partial snippets or diffs, and explain new React/Next.js concepts step-by-step.
- **Stack & Architecture:** Solo UK EV ownership & comparison platform built with **Next.js 16 App Router** (`cacheComponents: true`), **TypeScript**, **Tailwind CSS**, **Supabase**, and **Vercel**.

---

## Business, Domain & SEO Context
- **Model:** 100% free B2C driver calculators and tools (no club logins or paywalls) to win UK organic traffic, trust, and community efficiency logs; monetise later via B2B channels (salary sacrifice referrals, caravan dealership embed widgets, mobile 13-pin towbar fitters, smart tariff/charger referrals).
- **Domains & Trademark:** Primary canonical domain is `https://www.gridmiles.co.uk`, plus `gridmiles.uk` secured for 308 redirect consolidation. UK IPO trademark search for `GridMiles` is clear (note: an unrelated German Bluetooth trip-logger app holds `gridmiles.com`).
- **SEO & Crawl Hygiene:**
  - GSC shows ~1.58K+ daily impressions (~82% UK) led by `/guide/cheapest-electric-cars-to-run` and `/guide/best-electric-cars-for-towing`.
  - Canonical tags across `/vehicles/[slug]`, `/recommend`, and guides are aligned to `https://www.gridmiles.co.uk`.
  - `app/robots.ts` disallows `/account`, `/admin`, `/login`, and `/api/` (ensure `allow: "/api/og/"` is kept open so social crawlers can fetch dynamic OpenGraph cards) and points `sitemap` to `https://www.gridmiles.co.uk/sitemap.xml`.

---

## Current State (Live in Production / Ready for Release)

### 1. Core Data, Vehicle Schema & Caching
- **Database:** 276 UK EVs across 47 manufacturers (`app/types/vehicle.ts`, `app/lib/vehicles.ts`), 100% Supabase-backed via `"use cache"` (`cacheLife("hours")`, `cacheTag("vehicles")`).
- **Expanded Vehicle Schema (`Vehicle` type & `mapVehicle`):**
  - `electricCarGrantBand` (`"band1"` = £3,750, `"band2"` = £1,500, or `null`) with helpers `getElectricCarGrantAmount()` and `getEffectivePurchasePrice()` in `app/lib/ukTaxConstants.ts`.
  - `v2lCapable` (boolean — Vehicle-to-Load 3-pin off-grid power output).
  - `heatPumpStandard` (boolean — standard-fit heat pump for UK winter efficiency).
  - `charging10to80Mins` (number | null — real-world 10–80% DC rapid charge curve time in minutes).
  - `vehicleRiskRating` (Thatcham VRR `1–99` for post-Aug 2024 UK models) with fallback to `insuranceGroup` (traditional ABI/Thatcham Group `1–50`).
- **Deep-Linking:** Query params (`?vehicle=`, `?vs=`, `?scenario=`, `?weight=`, `?miles=`, `?weather=`, plus full matcher params on `/recommend`) are live across `/vehicle-hub`, `/vehicles/[slug]`, `/manufacturers/[make]`, `/calculator`, `/compare`, `/route-estimator`, `/company-car-bik`, `/towing-matcher`, and `/recommend`.

### 2. Community Efficiency Engine
- Expanded Supabase `efficiency_submissions` with `scenario` (`solo`, `caravan`, `trailer`, `roof_box`), `towed_weight_kg`, `weather` (`mild`, `cold`, `wet_windy`), `distance_miles`, DB check constraints, composite indexing, and public `SELECT` RLS for `share_enabled = true`.
- Cached server aggregation helper `app/lib/efficiency.ts` (`getVehicleEfficiencySummary`, `getAllEfficiencySummaries` using `"use cache"`, `cacheTag("efficiency")`, and IQR outlier filtering).
- Server Action `app/actions/efficiency.ts` (`submitEfficiencyAction`) with server-side validation and immediate `revalidateTag("efficiency", "max")` cache invalidation.

### 3. Route Estimator, Caravan Towing Matcher & "No-Unhitch" Charging Corridors
- **UK EV Caravan Outfit Matcher (`/towing-matcher`):**
  - `app/lib/towingMatcher.ts`, `app/towing-matcher/page.tsx`, `TowingMatcherClient.tsx` — Evaluates plated braked tow limits, 85% novice vs. 100% experienced kerbweight ratios (battery/body-estimated + optional V5C kerbweight override), UK Category B 3,500 kg MAM notes, real-world caravan towing range, 10–80% rapid stop cadence, V2L off-grid readiness, and compatible 85% EV alternatives.
- **"No-Unhitch" Drive-Through Charging Corridor Mode (`RouteEstimator`):**
  - Built into `app/components/RouteEstimator.tsx` alongside UK rapid charging network pricing tiers (`app/lib/chargingNetworks.ts` — Tesla Open-to-All `56p`, Sainsbury's Smart Charge `75p`, Gridserve `79p`, InstaVolt/Osprey `85p`, Custom).
  - Highlights UK drive-through / long-bay rapid charging hubs (`app/lib/towingCorridors.ts`) when caravan towing mode is active, backed by Supabase `charger_bay_reports` and Server Action `app/actions/chargerBay.ts` for community bay-access tagging (`Drive-Through / No Unhitch`, `Pull-Alongside Possible`, `Standard Bay — Must Unhitch`).
  - Includes load presets (`solo`, `roof_box`, `trailer`, `caravan` with `300–2,500 kg` slider), UK weather multipliers (factoring `heatPumpStandard`), braked tow-limit alerts, postcode-to-postcode routing, and inline post-trip efficiency logging.

### 4. Vehicle Profile Intelligence (`/vehicles/[slug]`)
- **Interactive UK Weather Range & 10–80% Charge Card (`app/components/vehicles/WinterRangeChargeCard.tsx`):**
  - Segmented weather toggle (**Mild 12°C+**, **Wet/Windy 8–12°C**, **Winter <7°C**) adjusting range and efficiency off real-world baselines or community weather logs, explicitly factoring `heatPumpStandard` (`-9%` winter vs. `-14%` resistive heater).
  - Displays 10–80% rapid stop time, sustained average kW, weather-adjusted miles added per 10–80% stop and 15-minute splash, smart home overnight fill cost (`6.5p/kWh`), and a WLTP vs. Mild visual range bar with a reference tick marker.
- **EV Caravan & Towing Readiness Section (`CaravanTowingReadinessSection`):**
  - Displays plated braked tow rating, estimated kerbweight & 85% novice caravan MTPLM guideline, benchmarked 1,450 kg motorway towing range, off-grid V2L pitch readiness, and direct deep-link to `/towing-matcher?vehicle=[slug]`.

### 5. UK Company Car BiK Calculator & True 4-Year UK TCO Matrix
- **4-Year UK TCO Engine (`app/lib/tco.ts`):**
  - Deterministic module (`calculateFourYearUkTco`) comparing **Salary Sacrifice (Net Take-Home)** vs. **Buy New (Private)** vs. **Buy 2-Year-Old Used** over a 48-month UK ownership window (`2026/27`–`2029/30`).
  - Factors in HMRC BiK escalation (`4% → 5% → 7% → 9%`), England/Wales/NI and Scottish marginal income tax + NI bands, GOV.UK Electric Car Grant discounts, Year 1 VED (`£10`) + Years 2–6 VED (`£200/yr`) + `£440/yr` Expensive Car Supplement (`>£50,000` RRP—including remaining Years 3–5 liability on 2-year-old used EVs), Thatcham VRR / ABI insurance estimates, and blended home off-peak vs. public rapid electricity costs.
- **Company Car, Salary Sacrifice & 4-Year Ownership Calculator (`/company-car-bik`):**
  - `app/company-car-bik/page.tsx` & `CompanyCarBikClient.tsx` featuring the 3-way 4-Year Ownership Matrix, £50k Expensive Car VED Trap alerts, £100k–£125k Personal Allowance taper callouts, £5,000 HMRC employee capital contribution cap, and ICE comparison savings.

### 6. Upgraded EV Finder (`/recommend`) & Dynamic OpenGraph Social Cards
- **EV Matcher Engine (`app/lib/evMatcher.ts` & `app/recommend/RecommendClient.tsx`):**
  - 5-question guided or single-page matcher supporting **Brand New (Cash / PCP)**, **Company Car / Salary Sacrifice (4% BiK)**, and **Approved Used**.
  - Computes 4-year effective monthly net TCO (`calculateFourYearUkTco`), flags £50k Expensive Car VED Supplement avoidance, syncs all filter selections to shareable URL query parameters, and uses `<Suspense>` in `app/recommend/page.tsx` for Next.js 16 Cache Components compatibility.
- **Dynamic `1200×630` OpenGraph Cards (`next/og`):**
  - `app/vehicles/[slug]/opengraph-image.tsx` (individual vehicle specs + live community logs).
  - `app/compare/[slug]/opengraph-image.tsx` (split-screen head-to-head comparison cards + programmatic SEO hub in `app/lib/comparePairs.ts`).
  - `app/api/og/recommend/route.tsx` & `app/recommend/opengraph-image.tsx` (shareable `#1 Best Match`, `% Fit`, 4-year TCO, and runners-up preview cards).

---

## Remaining Roadmap (Next Up)

### Phase 6 — SEO Content Expansion, Social Cards & Towing Depth
- **Dedicated SEO Guide (`/guide/no-unhitch-ev-charging-uk`):** Publish a searchable UK caravan EV charging hub guide powered by `CURATED_UK_NO_UNHITCH_HUBS` and live `charger_bay_reports` tallies, wired into `app/sitemap.ts` and `/towing-matcher`.
- **Dynamic OpenGraph Card for `/company-car-bik`:** Add `/api/og/bik` so company car drivers can share a `1200×630` 4% BiK & 4-year net TCO breakdown card.
- **Expanded Towing Engineering Specs:** Add noseweight limits (S-value), vehicle payload, and Gross Train Weight (GTW) to `Vehicle` and `towingMatcher.ts`.
- **Community Sample Confidence & Leaderboard:** Add confidence badges (`High / Medium / Early Data`) based on `efficiency_submissions` depth and a **"Most-Logged UK EVs"** widget.

### Phase 7 — Live UK Weather Range Radar & Personalisation
- **Live UK Weather Range Adjustment:** Pair route coordinates or saved `My Garage` postcode with Open-Meteo live UK temperature/wind data to dynamically adjust solo and towing range predictions in `RouteEstimator` and `WinterRangeChargeCard`.
- **My Garage Cloud Sync & TCO Presets:** Persist saved garage vehicles, caravan MTPLM, home tariff, and tax band across devices and pre-fill `/company-car-bik`, `/route-estimator`, and `/recommend`.

---

## First Step for Next Session
Pick the next feature from **Phase 6** or **Phase 7** above (for example: building `/guide/no-unhitch-ev-charging-uk`, adding the `/company-car-bik` dynamic OG share card, or wiring live Open-Meteo UK weather into `RouteEstimator`) and tell me which existing files to upload first so I can provide complete, drop-in replacement files.
