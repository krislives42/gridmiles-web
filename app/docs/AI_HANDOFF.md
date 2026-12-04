GridMiles Project Context & Preferences
Developer: Kris (feel free to use relaxed UK terminology like "mate"). Experienced Power Apps developer, newer to React, TypeScript, Next.js, Supabase, and Vercel.
Coding Style: Always provide complete replacement files rather than partial snippets, and explain new React/Next.js concepts step-by-step.
Stack & Architecture: Solo UK EV ownership & comparison platform built with Next.js 16 App Router (`cacheComponents: true`), TypeScript, Tailwind CSS, Supabase, and Vercel.

Current State (Live — Phases 1, 2 & 3 Complete):
- **Core Data & Caching:**
  - All pages, tools, guides, and `app/sitemap.ts` are 100% Supabase-backed via `app/lib/vehicles.ts` (`"use cache"`, `cacheLife("hours")`, `cacheTag("vehicles")`).
  - Deep-linking (`?vehicle=`, `?vs=`, `?scenario=`, `?weight=`, `?miles=`, `?weather=`) is live across `/vehicle-hub`, `/vehicles/[slug]`, `/manufacturers/[make]`, `/calculator`, `/compare`, `/route-estimator`, and `/recommend`.
- **Phase 1 (Completed):**
  - Expanded Supabase `efficiency_submissions` with `scenario` (`solo`, `caravan`, `trailer`, `roof_box`), `towed_weight_kg`, `weather` (`mild`, `cold`, `wet_windy`), `distance_miles`, DB check constraints, composite indexing, and public `SELECT` RLS for `share_enabled = true`.
  - Built cached server aggregation helper `app/lib/efficiency.ts` (`getVehicleEfficiencySummary`, `getAllEfficiencySummaries` using `"use cache"`, `cacheTag("efficiency")`, and IQR outlier filtering).
  - Created Server Action `app/actions/efficiency.ts` (`submitEfficiencyAction`) with server-side validation and immediate `revalidateTag("efficiency", "max")` cache invalidation.
  - Upgraded `/calculator`, `/vehicles/[slug]`, and `/compare` with community efficiency data, arrival SOC bars, and tow-limit warnings.
- **Phase 2 (Completed):**
  - Created UK rapid charging network pricing tiers in `app/lib/chargingNetworks.ts` (Tesla Open-to-All `56p`, Sainsbury's Smart Charge `75p`, Gridserve `79p`, InstaVolt/Osprey `85p`, Custom).
  - Built dual-mode shared client engine `app/components/RouteEstimator.tsx` supporting single-vehicle and side-by-side comparison modes, load presets (`solo`, `roof_box`, `trailer`, `caravan` with `300–2,500 kg` slider), UK weather multipliers, braked tow-limit alerts, rapid dwell-time estimates, and an inline post-trip **Log Actual Efficiency** form wired to `submitEfficiencyAction`.
  - Created dedicated `/route-estimator` (`app/route-estimator/page.tsx` + `RouteEstimatorClient.tsx`) with URL query syncing and integrated `RouteEstimator` into `/compare` (`app/compare/CompareClient.tsx`), `SiteLayout.tsx`, `SiteFooter.tsx`, and `app/sitemap.ts`.
- **Phase 3 (Completed):**
  - Created automated `1200x630` dynamic OpenGraph cards at `app/vehicles/[slug]/opengraph-image.tsx` using `ImageResponse` (`next/og`), embedding `public/GridMiles-Logo.png` via Base64 alongside live community solo/towing efficiency, real-world range, peak DC charge, and plated tow limit.
  - Updated `app/whats-new/page.tsx`, `CHANGELOG.md`, and `ROADMAP.md`.

Remaining Roadmap (Next Up):
- **Phase 5 & 6 Polish (Towing & Community Intelligence):**
  - Expand towing specs (noseweight limits, payload, Gross Train Weight / GTW, and 85% caravan kerbweight match indicator).
  - Add vehicle/range confidence badges based on community sample depth and a "Most-Logged UK EVs" widget.
- **Phase 7 & 8 (Accounts, Personalisation & Advanced Ownership):**
  - Supabase Auth user accounts (saved vehicles, saved comparisons, saved route/caravan presets).
  - Postcode-to-postcode UK route lookup, drive-through rapid hub filter, and company car BiK / salary sacrifice tax calculator.

First Step: Let's pick the next feature from the roadmap above—tell me which one you want to build next and what existing files you need from me first.
