# GridMiles — AI Handoff & Project Context

## Developer Profile & Coding Preferences
- **Developer:** Kris (relaxed UK terminology like "mate" is welcome). Experienced Power Apps developer; building fluency in React, TypeScript, Next.js, Supabase, and Vercel.
- **Coding Style:** Always provide **complete replacement files** rather than partial snippets or diffs, and explain new React/Next.js concepts step-by-step.
- **Stack & Architecture:** Solo UK EV ownership & comparison platform built with **Next.js 16 App Router** (`cacheComponents: true`), **TypeScript**, **Tailwind CSS**, **Supabase**, and **Vercel**.

---

## Current State (Live — Phases 1 through 5 + Programmatic SEO & 4-Year UK TCO Complete)

### 1. Core Data, Vehicle Schema & Caching
- All pages, tools, guides, and `app/sitemap.ts` are 100% Supabase-backed via `app/lib/vehicles.ts` (`"use cache"`, `cacheLife("hours")`, `cacheTag("vehicles")`).
- **Expanded Vehicle Schema (`Vehicle` type & `mapVehicle`):**
  - `electricCarGrantBand` (`"band1"` = £3,750, `"band2"` = £1,500, or `null`) with helpers `getElectricCarGrantAmount()` and `getEffectivePurchasePrice()` in `app/lib/ukTaxConstants.ts`.
  - `v2lCapable` (boolean — Vehicle-to-Load 3-pin off-grid power output).
  - `heatPumpStandard` (boolean — standard-fit heat pump for UK winter efficiency).
  - `charging10to80Mins` (number | null — real-world 10–80% DC rapid charge curve time in minutes).
  - `vehicleRiskRating` (Thatcham VRR `1–99` for post-Aug 2024 UK models) with fallback to `insuranceGroup` (traditional ABI/Thatcham Group `1–50`).
- **Deep-Linking:** Query params (`?vehicle=`, `?vs=`, `?scenario=`, `?weight=`, `?miles=`, `?weather=`) are live across `/vehicle-hub`, `/vehicles/[slug]`, `/manufacturers/[make]`, `/calculator`, `/compare`, `/route-estimator`, `/company-car-bik`, and `/recommend`.

### 2. Community Efficiency Engine (Phase 1)
- Expanded Supabase `efficiency_submissions` with `scenario` (`solo`, `caravan`, `trailer`, `roof_box`), `towed_weight_kg`, `weather` (`mild`, `cold`, `wet_windy`), `distance_miles`, DB check constraints, composite indexing, and public `SELECT` RLS for `share_enabled = true`.
- Built cached server aggregation helper `app/lib/efficiency.ts` (`getVehicleEfficiencySummary`, `getAllEfficiencySummaries` using `"use cache"`, `cacheTag("efficiency")`, and IQR outlier filtering).
- Created Server Action `app/actions/efficiency.ts` (`submitEfficiencyAction`) with server-side validation and immediate `revalidateTag("efficiency", "max")` cache invalidation.

### 3. Route & Caravan Towing Estimator + Rapid Networks (Phase 2)
- Created UK rapid charging network pricing tiers in `app/lib/chargingNetworks.ts` (Tesla Open-to-All `56p`, Sainsbury's Smart Charge `75p`, Gridserve `79p`, InstaVolt/Osprey `85p`, Custom).
- Built dual-mode shared client engine `app/components/RouteEstimator.tsx` supporting single-vehicle and side-by-side comparison modes, load presets (`solo`, `roof_box`, `trailer`, `caravan` with `300–2,500 kg` slider), UK weather multipliers (accounting for `heatPumpStandard`), braked tow-limit alerts, 10–80% rapid dwell-time estimates, V2L off-grid callouts, postcode-to-postcode UK route lookup, and an inline post-trip **Log Actual Efficiency** form wired to `submitEfficiencyAction`.
- Dedicated `/route-estimator` (`app/route-estimator/page.tsx` + `RouteEstimatorClient.tsx`) and integrated `RouteEstimator` into `/compare` (`app/compare/CompareClient.tsx`).

### 4. Dynamic OG Social Cards, Programmatic SEO & Crawl Hygiene (Phase 3 & 4)
- Automated `1200x630` dynamic OpenGraph cards at `app/vehicles/[slug]/opengraph-image.tsx` and split-screen comparison cards at `app/compare/[slug]/opengraph-image.tsx` using `ImageResponse` (`next/og`).
- Built programmatic comparison pair builder (`app/lib/comparePairs.ts`), dedicated SEO comparison pages (`app/compare/[slug]/page.tsx`), internal comparison links on vehicle profiles, and the crawlable **"Popular 2026 UK EV Comparisons"** link hub inside `app/compare/CompareClient.tsx`.
- Updated `app/robots.ts` to disallow `/account`, `/admin`, `/login`, and `/api/` while pointing `sitemap` to `https://www.gridmiles.co.uk/sitemap.xml`.
- Updated `app/whats-new/page.tsx`, `CHANGELOG.md`, and `ROADMAP.md`.

### 5. UK Company Car BiK Calculator & True 4-Year UK TCO Matrix (Latest)
- **4-Year UK TCO Engine (`app/lib/tco.ts`):**
  - Pure deterministic module (`calculateFourYearUkTco`) comparing **Salary Sacrifice (Net Take-Home)** vs. **Buy New (Private)** vs. **Buy 2-Year-Old Used** over a 48-month UK ownership window (`2026/27`–`2029/30`).
  - Factors in HMRC BiK escalation (`4% → 5% → 7% → 9%`), England/Wales/NI and Scottish marginal income tax + NI bands, GOV.UK Electric Car Grant discounts, Year 1 VED (`£10`) + Years 2–6 VED (`£200/yr`) + `£440/yr` Expensive Car Supplement (`>£50,000` RRP—including remaining Years 3–5 liability on 2-year-old used EVs), Thatcham VRR / ABI insurance estimates, and blended home off-peak vs. public rapid electricity costs.
- **Company Car, Salary Sacrifice & 4-Year Ownership Calculator (`/company-car-bik`):**
  - `app/company-car-bik/page.tsx` & `CompanyCarBikClient.tsx` featuring the 3-way 4-Year Ownership Matrix, £50k Expensive Car VED Trap alerts, £100k–£125k Personal Allowance taper callouts, £5,000 HMRC employee capital contribution cap, and ICE comparison savings.
- **Full Platform Rollout of UK Grant, V2L, Heat Pump, 10–80% Curves & VRR:**
  - Live across `Vehicle Profile`, `Vehicle Hub`, `Compare`, `Calculator`, `Recommend`, `Best Towing Guide`, and `Fastest Charging Guide`.

---

## Remaining Roadmap (Next Up)

### Phase 6 — Towing Engineering & Community Intelligence
- **Caravan-Friendly Charging Corridor Filter:** Flag drive-through / trailer-accessible UK rapid charging hubs along planned routes in `RouteEstimator`, allowing members to tag hubs as *"Caravan Friendly (No Unhitch)"* or *"Must Unhitch"*.
- **Expanded Towing Engineering Specs:** Add noseweight limits (S-value), vehicle payload, Gross Train Weight (GTW), and an 85% caravan kerbweight match indicator for UK tourers.
- **Community Sample Confidence:** Add confidence badges (`High / Medium / Early Data`) based on community log sample depth and a **"Most-Logged UK EVs"** leaderboard/widget.

### Phase 7 — Live UK Weather Range Radar & Personalisation
- **Live UK Weather Range Adjustment:** Pair route coordinates or saved `My Garage` postcode with Open-Meteo live UK temperature/wind data to dynamically adjust solo and towing range predictions (highlighting real-world heat pump savings).
- **My Garage Cloud Sync & TCO Presets:** Persist saved garage vehicles, caravan weights, home tariff, and tax band across devices and pre-fill `/company-car-bik` and `/route-estimator`.

---

## First Step for Next Session
Pick the next feature from the roadmap above and tell me which existing files you want to upload first so I can provide complete, drop-in replacement files.

Continue building GridMiles (gridmiles.co.uk) — our independent, 100% free UK EV intelligence, BiK tax, running-cost, and caravan towing platform (Next.js 16 App Router, TypeScript, Tailwind CSS, Supabase, Vercel).

### Current Project & Business Context
1. **Business & Brand Strategy:**
   - **Model:** Keep all B2C driver calculators and tools 100% free (no club logins or paywalls) to win UK organic traffic, trust, and community efficiency logs; monetise later via B2B channels (salary sacrifice referrals, caravan dealership embed widgets, mobile 13-pin towbar fitters, smart tariff/charger referrals).
   - **Domains & Trademark:** Primary canonical domain is `https://www.gridmiles.co.uk`, plus `gridmiles.uk` secured for 308 redirect consolidation. UK IPO trademark search for `GridMiles` is clear (note: an unrelated German Bluetooth trip-logger app holds `gridmiles.com`).
   - **SEO Status:** GSC shows ~1.58K daily impressions (~82% UK) led by `/guide/cheapest-electric-cars-to-run` and `/guide/best-electric-cars-for-towing`. Canonical tags on `/vehicles/[slug]` and `/guide/best-electric-cars-for-towing` are aligned to `www.gridmiles.co.uk`.

2. **What Is Live in Code:**
   - **Database:** 276 UK EVs across 47 manufacturers (`app/types/vehicle.ts`, `app/lib/vehicles.ts`) + community efficiency submissions (`app/lib/efficiency.ts` with `solo`, `caravan`, `trailer`, `roof_box` scenarios).
   - **Core Tools:**
     - `/towing-matcher` (`app/lib/towingMatcher.ts`, `app/towing-matcher/page.tsx`, `TowingMatcherClient.tsx`) — Free UK EV Caravan Outfit Matcher evaluating plated braked tow limits, 85% novice vs. 100% experienced kerbweight ratios (battery/body-estimated + optional V5C kerbweight override), UK Category B 3,500 kg MAM notes, real-world caravan towing range, 10–80% rapid stop cadence, V2L off-grid readiness, and compatible 85% EV alternatives. Wired into `ToolsMenu.tsx`, `SiteFooter.tsx`, `app/sitemap.ts`, and `BestTowingClient.tsx`.
     - `/route-estimator` — UK postcode trip & caravan towing range planner.
     - `/company-car-bik` (`app/lib/tco.ts`) — 2026/27–2029/30 HMRC BiK & 4-year TCO engine.
     - `/compare/[slug]` — Programmatic head-to-head comparison pages with dynamic `next/og` cards.

3. **Today's Next Two Priorities (Caravan Niche Expansion):**
   - **Priority A — Expanded Towing & Caravan Specs on Vehicle Profile Pages (`/vehicles/[slug]`):** Surface a dedicated EV Caravan & Towing Readiness block on every vehicle profile showing plated braked tow limit, estimated kerbweight & 85% max caravan MTPLM guideline, estimated motorway towing range (for a 1,450 kg caravan), V2L off-grid pitch capability, and a deep link straight into `/towing-matcher?vehicle=[slug]`.
   - **Priority B — "No-Unhitch" Drive-Through Charging Corridor Mode in `RouteEstimator`:** When caravan towing mode is active, highlight UK drive-through / long-bay rapid charging hubs (e.g., Gridserve Electric Forecourts, Moto/Welcome Break drive-through hubs, Tesla V4 long bays) and add community bay-access tagging (`Drive-Through / No Unhitch`, `Pull-Alongside Possible`, `Standard Bay — Must Unhitch`) so caravanners know where they can charge without unhitching.

Start with **Priority A**: ask me for `app/vehicles/[slug]/page.tsx` so we can wire the EV Caravan & Towing Readiness card and `/towing-matcher` deep link directly into the vehicle profile pages.
