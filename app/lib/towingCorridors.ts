import type { RouteChargerHub } from "@/app/api/chargers/route";

export type BayAccessType =
  | "drive_through"
  | "pull_alongside"
  | "must_unhitch";

export interface BayAccessSummary {
  hubKey: string;
  consensus: BayAccessType | null;
  driveThroughCount: number;
  pullAlongsideCount: number;
  mustUnhitchCount: number;
  totalReports: number;
  latestNote: string | null;
}

export interface CuratedTowingHub {
  id: string;
  name: string;
  operator: string;
  corridor: string;
  town: string;
  postcode: string;
  lat: number;
  lng: number;
  maxPowerKw: number;
  totalPoints: number;
  estimatedRatePence: number;
  defaultBayAccess: BayAccessType;
  caravanNote: string;
}

export const CURATED_UK_NO_UNHITCH_HUBS: CuratedTowingHub[] = [
  {
    id: "curated-gridserve-braintree",
    name: "Gridserve Electric Forecourt Braintree",
    operator: "Gridserve",
    corridor: "A120 / M11",
    town: "Braintree",
    postcode: "CM77 8AA",
    lat: 51.8698,
    lng: 0.5262,
    maxPowerKw: 350,
    totalPoints: 36,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Dedicated extra-long pull-through bays built for caravans & vans (up to 14m rigs).",
  },
  {
    id: "curated-gridserve-norwich",
    name: "Gridserve Electric Forecourt Norwich",
    operator: "Gridserve",
    corridor: "A47 / A11",
    town: "Norwich",
    postcode: "NR5 9ED",
    lat: 52.6512,
    lng: 1.1846,
    maxPowerKw: 350,
    totalPoints: 36,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Dedicated drive-through rapid bays with wide turning circle and on-site cafe/toilets.",
  },
  {
    id: "curated-gridserve-gatwick",
    name: "Gridserve Electric Forecourt London Gatwick",
    operator: "Gridserve",
    corridor: "M23 J9",
    town: "Crawley",
    postcode: "RH6 0NN",
    lat: 51.1614,
    lng: -0.1631,
    maxPowerKw: 350,
    totalPoints: 30,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Dedicated drive-through high-power bays on M23 Gatwick spur; no unhitching required.",
  },
  {
    id: "curated-gridserve-stevenage",
    name: "Gridserve Electric Forecourt Stevenage",
    operator: "Gridserve",
    corridor: "A1(M) J7",
    town: "Stevenage",
    postcode: "SG1 1EP",
    lat: 51.9023,
    lng: -0.2067,
    maxPowerKw: 350,
    totalPoints: 30,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Purpose-built EV forecourt with pull-through bays suitable for touring caravans.",
  },
  {
    id: "curated-moto-rugby",
    name: "Moto Rugby Services (M6 J1) — Gridserve & Tesla",
    operator: "Gridserve / Tesla",
    corridor: "M6 J1 / M1",
    town: "Rugby",
    postcode: "CV23 0EZ",
    lat: 52.4048,
    lng: -1.2292,
    maxPowerKw: 350,
    totalPoints: 24,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Dedicated long drive-through Gridserve bays in main EV zone; easy M6/M1/A14 access.",
  },
  {
    id: "curated-moto-exeter",
    name: "Moto Exeter Services (M5 J30) — Gridserve",
    operator: "Gridserve",
    corridor: "M5 J30 / A30",
    town: "Exeter",
    postcode: "EX2 7HF",
    lat: 50.7138,
    lng: -3.4712,
    maxPowerKw: 350,
    totalPoints: 24,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Key South West Devon/Cornwall gateway with dedicated drive-through caravan bays.",
  },
  {
    id: "curated-moto-pease-pottage",
    name: "Moto Pease Pottage (M23 J11) — Gridserve",
    operator: "Gridserve",
    corridor: "M23 J11 / A23",
    town: "Crawley",
    postcode: "RH11 9YA",
    lat: 51.0897,
    lng: -0.2035,
    maxPowerKw: 350,
    totalPoints: 18,
    estimatedRatePence: 79,
    defaultBayAccess: "drive_through",
    caravanNote:
      "Drive-through rapid bays in HGV/caravan-accessible zone en route to Sussex coast.",
  },
  {
    id: "curated-welcome-break-fleet",
    name: "Welcome Break Fleet Services (M3 J4a/5) — Gridserve",
    operator: "Gridserve",
    corridor: "M3",
    town: "Fleet",
    postcode: "GU51 1AA",
    lat: 51.2981,
    lng: -0.8384,
    maxPowerKw: 350,
    totalPoints: 18,
    estimatedRatePence: 79,
    defaultBayAccess: "pull_alongside",
    caravanNote:
      "End/perimeter rapid bays allow pull-alongside charging off-peak without unhitching.",
  },
  {
    id: "curated-tesla-banbury",
    name: "Tesla Supercharger Banbury Gateway (V4 Long Bays)",
    operator: "Tesla Open-to-All",
    corridor: "M40 J11",
    town: "Banbury",
    postcode: "OX16 3ER",
    lat: 52.0695,
    lng: -1.3186,
    maxPowerKw: 250,
    totalPoints: 16,
    estimatedRatePence: 56,
    defaultBayAccess: "pull_alongside",
    caravanNote:
      "V4 long-cable stalls; end bays allow pulling alongside on quieter mornings/evenings.",
  },
  {
    id: "curated-tesla-wyboston",
    name: "Tesla Supercharger Wyboston Lakes (A1 / A428)",
    operator: "Tesla Open-to-All",
    corridor: "A1 / A428",
    town: "St Neots",
    postcode: "MK44 3AL",
    lat: 52.2089,
    lng: -0.2965,
    maxPowerKw: 250,
    totalPoints: 12,
    estimatedRatePence: 56,
    defaultBayAccess: "pull_alongside",
    caravanNote:
      "Spacious hotel car park layout with V4 stalls; end bay usable without unhitching.",
  },
  {
    id: "curated-welcome-break-gordano",
    name: "Welcome Break Gordano Services (M5 J19)",
    operator: "Gridserve",
    corridor: "M5 J19",
    town: "Bristol",
    postcode: "BS20 7XG",
    lat: 51.4744,
    lng: -2.7042,
    maxPowerKw: 350,
    totalPoints: 16,
    estimatedRatePence: 79,
    defaultBayAccess: "pull_alongside",
    caravanNote:
      "Popular M5 Bristol stop; outer rapid bays can accommodate hitched rigs off-peak.",
  },
  {
    id: "curated-moto-cherwell-valley",
    name: "Moto Cherwell Valley (M40 J10) — Gridserve",
    operator: "Gridserve",
    corridor: "M40 J10 / A43",
    town: "Bicester",
    postcode: "OX27 7RD",
    lat: 51.9616,
    lng: -1.1862,
    maxPowerKw: 350,
    totalPoints: 18,
    estimatedRatePence: 79,
    defaultBayAccess: "pull_alongside",
    caravanNote:
      "High-power M40 hub; perimeter bays suitable for hitched outfits during off-peak hours.",
  },
];

export const BAY_ACCESS_META: Record<
  BayAccessType,
  {
    label: string;
    shortLabel: string;
    badgeClasses: string;
    icon: string;
  }
> = {
  drive_through: {
    label: "Drive-Through / No Unhitch",
    shortLabel: "No Unhitch",
    badgeClasses:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    icon: "🚛",
  },
  pull_alongside: {
    label: "Pull-Alongside Possible",
    shortLabel: "Pull-Alongside",
    badgeClasses:
      "border-amber-500/40 bg-amber-500/15 text-amber-200",
    icon: "↔️",
  },
  must_unhitch: {
    label: "Standard Bay — Must Unhitch",
    shortLabel: "Must Unhitch",
    badgeClasses:
      "border-rose-500/40 bg-rose-500/15 text-rose-200",
    icon: "🔌",
  },
};

function haversineMiles(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findCuratedHubsNearRoute(
  coordinates: [number, number][],
  maxDetourMiles = 12
): RouteChargerHub[] {
  if (!coordinates || coordinates.length === 0) return [];

  const sampled: [number, number][] = [];
  const step = Math.max(1, Math.floor(coordinates.length / 80));
  for (let i = 0; i < coordinates.length; i += step) {
    sampled.push(coordinates[i]);
  }
  sampled.push(coordinates[coordinates.length - 1]);

  const matches: RouteChargerHub[] = [];

  for (const hub of CURATED_UK_NO_UNHITCH_HUBS) {
    let minMiles = Infinity;
    for (const [lng, lat] of sampled) {
      const dist = haversineMiles(lat, lng, hub.lat, hub.lng);
      if (dist < minMiles) minMiles = dist;
    }

    if (minMiles <= maxDetourMiles) {
      matches.push({
        id: hub.id,
        name: hub.name,
        operator: hub.operator,
        town: hub.town,
        postcode: hub.postcode,
        lat: hub.lat,
        lng: hub.lng,
        maxPowerKw: hub.maxPowerKw,
        totalPoints: hub.totalPoints,
        distanceMiles: Math.round(minMiles * 10) / 10,
        estimatedRatePence: hub.estimatedRatePence,
        caravanNote: hub.caravanNote,
      });
    }
  }

  return matches.sort((a, b) => a.distanceMiles - b.distanceMiles);
}

function inferBayAccessFromNote(note: string | null | undefined): BayAccessType | null {
  if (!note) return null;
  const text = note.toLowerCase();

  if (
    text.includes("must unhitch") ||
    text.includes("need unhitching") ||
    text.includes("likely need unhitching") ||
    text.includes("nose-in") ||
    text.includes("nose in") ||
    text.includes("unhitch required")
  ) {
    return "must_unhitch";
  }

  if (
    text.includes("drive-through") ||
    text.includes("drive through") ||
    text.includes("pull-through") ||
    text.includes("pull through") ||
    text.includes("no unhitching required")
  ) {
    return "drive_through";
  }

  if (text.includes("pull-alongside") || text.includes("pull alongside")) {
    return "pull_alongside";
  }

  return null;
}

export function inferHubBayAccess(
  hub: RouteChargerHub,
  communitySummary?: BayAccessSummary
): {
  bayAccess: BayAccessType;
  isCommunityVerified: boolean;
  reportCount: number;
  note: string | null;
} {
  if (communitySummary && communitySummary.consensus) {
    const note = communitySummary.latestNote ?? hub.caravanNote ?? null;
    const noteDerived = inferBayAccessFromNote(note);
    return {
      bayAccess: noteDerived ?? communitySummary.consensus,
      isCommunityVerified: true,
      reportCount: communitySummary.totalReports,
      note,
    };
  }

  const curated = CURATED_UK_NO_UNHITCH_HUBS.find((c) => c.id === hub.id);
  if (curated) {
    const noteDerived = inferBayAccessFromNote(curated.caravanNote);
    return {
      bayAccess: noteDerived ?? curated.defaultBayAccess,
      isCommunityVerified: false,
      reportCount: 0,
      note: curated.caravanNote,
    };
  }

  const noteDerived = inferBayAccessFromNote(hub.caravanNote);
  if (noteDerived) {
    return {
      bayAccess: noteDerived,
      isCommunityVerified: false,
      reportCount: 0,
      note: hub.caravanNote ?? null,
    };
  }

  const haystack = `${hub.name} ${hub.operator}`.toLowerCase();

  if (
    haystack.includes("electric forecourt") ||
    haystack.includes("moto rugby") ||
    haystack.includes("moto exeter")
  ) {
    return {
      bayAccess: "drive_through",
      isCommunityVerified: false,
      reportCount: 0,
      note:
        hub.caravanNote ??
        "Dedicated drive-through rapid bays identified at this hub.",
    };
  }

  if (haystack.includes("tesla") || haystack.includes("gridserve")) {
    return {
      bayAccess: "pull_alongside",
      isCommunityVerified: false,
      reportCount: 0,
      note:
        hub.caravanNote ??
        "Check perimeter/end bays — pull-alongside may be possible off-peak.",
    };
  }

  return {
    bayAccess: "must_unhitch",
    isCommunityVerified: false,
    reportCount: 0,
    note:
      hub.caravanNote ??
      "Standard perpendicular parking bays — plan to unhitch caravan.",
  };
}
