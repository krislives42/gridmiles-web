# GridMiles — AI Handoff & Project Context

## Developer Profile & Coding Preferences
- **Developer:** Kris (relaxed UK terminology like "mate" is welcome). Experienced Power Apps developer; building fluency in React, TypeScript, Next.js, Supabase, and Vercel.
- **Coding Style:** Always provide **complete replacement files** rather than partial snippets or diffs, and explain new React/Next.js concepts step-by-step.
- **Stack & Architecture:** Solo UK EV ownership & comparison platform built with **Next.js 16 App Router** (`cacheComponents: true`), **TypeScript**, **Tailwind CSS**, **Supabase**, and **Vercel**.

---

## Current State (Live — Phases 1 through 4 + UK Fleet/Grant Expansion Complete)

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

### 4. Dynamic OG Social Cards & Release Docs (Phase 3)
- Automated `1200x630` dynamic OpenGraph cards at `app/vehicles/[slug]/opengraph-image.tsx` using `ImageResponse` (`next/og`), embedding `public/GridMiles-Logo.png` via Base64 alongside live community solo/towing efficiency, real-world range, peak DC charge, and plated tow limit.
- Updated `app/whats-new/page.tsx`, `CHANGELOG.md`, and `ROADMAP.md`.

### 5. UK Company Car BiK Calculator, Grant Pricing & Spec Rollout (Latest)
- **Company Car & Salary Sacrifice BiK Calculator (`/company-car-bik`):**
  - `app/company-car-bik/page.tsx` & `CompanyCarBikClient.tsx` using `UK_BIK_SCHEDULE` (`4%` in 2026/27 through `9%` in 2029/30) and `UK_TAX_BANDS` (England/Wales/NI + Scottish tax jurisdictions).
  - Supports both **Company Car (BiK Tax Only)** and **Salary Sacrifice (Net Take-Home Cost)** modes, £5,000 HMRC employee capital contribution cap, ICE comparison savings, and GOV.UK Electric Car Grant notes.
- **Full Platform Rollout of UK Grant, V2L, Heat Pump, 10–80% Curves & VRR:**
  - `app/vehicles/[slug]/page.tsx`: Displays `GrantPriceBlock`, V2L & Heat Pump badges, 10–80% rapid charge subtext, VRR/Insurance Group rating, Company Car BiK link, and Community Real-World Efficiency breakdown.
  - `app/guide/best-electric-cars-for-towing/BestTowingClient.tsx`: Includes **AWD Only** and **⚡ V2L Off-Grid Only** filters, `⚡ V2L Ready` pills, and `10–80%` rapid charge times.
  - `app/calculator/CalculatorClient.tsx`: Displays 10–80% DC charge times plus a Spec & UK Grant badge strip (Effective Grant Price, Standard Heat Pump, V2L Power, and VRR/Insurance Group) inside Vehicle Baseline.
  - Also integrated across `Vehicle Hub`, `Compare`, `Recommend`, and `Fastest Charging Guide`.

---

## Remaining Roadmap (Next Up)

### Phase 5 & 6 — Towing Engineering & Community Intelligence
- **Expanded Towing Engineering Specs:** Add noseweight limits (S-value), vehicle payload, Gross Train Weight (GTW), and an 85% caravan kerbweight match indicator for UK tourers.
- **Community Sample Confidence:** Add confidence badges (`High / Medium / Early Data`) based on community log sample depth and a **"Most-Logged UK EVs"** leaderboard/widget.
- **Caravan-Friendly Charging Filter:** Flag drive-through / trailer-accessible UK rapid charging hubs along planned routes.

### Phase 7 & 8 — Accounts, Personalisation & Total Cost of Ownership (TCO)
- **Supabase Auth User Accounts:** Saved garage vehicles, saved side-by-side comparisons, and saved caravan/rig presets synced across devices.
- **Full 3–5 Year TCO Modelling:** Combine depreciation curves, £195/yr VED + Expensive Car Supplement (>£50k), insurance risk tier estimates, servicing, and charging/BiK costs into a single ownership dashboard.

---

## First Step for Next Session
Pick the next feature from the roadmap above and tell me which existing files you want to upload first so I can provide complete, drop-in replacement files.
