import { NextRequest, NextResponse } from "next/server";

export interface RouteChargerHub {
  id: string;
  name: string;
  operator: string;
  town: string;
  postcode: string;
  lat: number;
  lng: number;
  distanceMiles: number;
  maxPowerKw: number;
  totalPoints: number;
  estimatedRatePence: number | null;
  caravanNote: string | null;
}

function inferOperatorRatePence(operator: string, title: string): number | null {
  const combined = `${operator} ${title}`.toLowerCase();
  if (combined.includes("tesla")) return 56;
  if (combined.includes("sainsbury")) return 75;
  if (combined.includes("gridserve") || combined.includes("electric highway"))
    return 79;
  if (combined.includes("instavolt")) return 85;
  if (combined.includes("osprey")) return 85;
  if (combined.includes("shell")) return 85;
  if (combined.includes("ionity")) return 74;
  if (combined.includes("fastned")) return 74;
  if (combined.includes("mfg")) return 79;
  if (combined.includes("bp pulse")) return 85;
  if (combined.includes("pod point")) return 72;
  return null;
}

function inferCaravanNote(operator: string, title: string): string | null {
  const combined = `${operator} ${title}`.toLowerCase();
  if (combined.includes("electric forecourt")) {
    return "Purpose-built forecourt — wide bays, check pull-through availability";
  }
  if (
    combined.includes("sainsbury") ||
    combined.includes("retail park") ||
    combined.includes("shopping")
  ) {
    return "Retail park car park — check bay layout & height barriers";
  }
  if (
    combined.includes("services") ||
    combined.includes("moto") ||
    combined.includes("welcome break") ||
    combined.includes("roadchef")
  ) {
    return "Motorway services — standard nose-in bays (likely requires unhitching)";
  }
  return null;
}

function haversineMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "Valid lat and lng query parameters are required." },
      { status: 400 }
    );
  }

  const ocmApiKey = process.env.OPEN_CHARGE_MAP_API_KEY;

  try {
    // Primary: Open Charge Map API (UK rapid >= 50kW within 8 miles)
    if (ocmApiKey) {
      const ocmUrl = new URL("https://api.openchargemap.io/v3/poi");
      ocmUrl.searchParams.set("output", "json");
      ocmUrl.searchParams.set("countrycode", "GB");
      ocmUrl.searchParams.set("latitude", String(lat));
      ocmUrl.searchParams.set("longitude", String(lng));
      ocmUrl.searchParams.set("distance", "8");
      ocmUrl.searchParams.set("distanceunit", "Miles");
      ocmUrl.searchParams.set("minpowerkw", "50");
      ocmUrl.searchParams.set("statustypeid", "50"); // Operational
      ocmUrl.searchParams.set("maxresults", "12");
      ocmUrl.searchParams.set("compact", "false");
      ocmUrl.searchParams.set("verbose", "false");

      const res = await fetch(ocmUrl.toString(), {
        headers: {
          "X-API-Key": ocmApiKey,
          "User-Agent": "GridMiles-UK-EV-Planner/1.0 (https://gridmiles.co.uk)",
        },
        next: { revalidate: 86400 },
      });

      if (res.ok) {
        const pois = await res.json();
        if (Array.isArray(pois)) {
          const hubs: RouteChargerHub[] = pois
            .map((poi) => {
              const address = poi.AddressInfo ?? {};
              const operatorName =
                poi.OperatorInfo?.Title ?? "UK Public Network";
              const title = address.Title ?? operatorName;
              const connections = Array.isArray(poi.Connections)
                ? poi.Connections
                : [];

              const maxPowerKw = connections.reduce(
                (max: number, c: { PowerKW?: number }) =>
                  typeof c.PowerKW === "number" && c.PowerKW > max
                    ? c.PowerKW
                    : max,
                50
              );

              const totalPoints =
                typeof poi.NumberOfPoints === "number" && poi.NumberOfPoints > 0
                  ? poi.NumberOfPoints
                  : Math.max(1, connections.length);

              const hubLat = Number(address.Latitude);
              const hubLng = Number(address.Longitude);
              const dist =
                typeof address.Distance === "number"
                  ? address.Distance
                  : haversineMiles(lat, lng, hubLat, hubLng);

              return {
                id: `ocm-${poi.ID}`,
                name: title,
                operator: operatorName,
                town: address.Town ?? "",
                postcode: address.Postcode ?? "",
                lat: hubLat,
                lng: hubLng,
                distanceMiles: Math.round(dist * 10) / 10,
                maxPowerKw: Math.round(maxPowerKw),
                totalPoints,
                estimatedRatePence: inferOperatorRatePence(operatorName, title),
                caravanNote: inferCaravanNote(operatorName, title),
              };
            })
            .sort(
              (a, b) =>
                b.maxPowerKw - a.maxPowerKw || a.distanceMiles - b.distanceMiles
            )
            .slice(0, 6);

          return NextResponse.json({ hubs, source: "openchargemap" });
        }
      }
    }

    // Fallback (No API key required): OpenStreetMap Overpass rapid chargers within 10km
    const overpassQuery = `
      [out:json][timeout:12];
      (
        node["amenity"="charging_station"]["socket:type2_combo"](around:10000,${lat},${lng});
        way["amenity"="charging_station"]["socket:type2_combo"](around:10000,${lat},${lng});
      );
      out center 15;
    `;

    const overpassRes = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "GridMiles-UK-EV-Planner/1.0 (https://gridmiles.co.uk)",
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
      next: { revalidate: 86400 },
    });

    if (!overpassRes.ok) {
      return NextResponse.json({ hubs: [], source: "unavailable" });
    }

    const overpassData = await overpassRes.json();
    const elements = Array.isArray(overpassData?.elements)
      ? overpassData.elements
      : [];

    const hubs: RouteChargerHub[] = elements
      .map(
        (el: {
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }) => {
          const tags = el.tags ?? {};
          const hubLat = el.lat ?? el.center?.lat ?? lat;
          const hubLng = el.lon ?? el.center?.lon ?? lng;
          const operator = tags.operator || tags.brand || "UK Rapid Hub";
          const name = tags.name || `${operator} Rapid Charger`;
          const rawOutput =
            tags["socket:type2_combo:output"] || tags.maxpower || "50";
          const parsedKw = parseInt(rawOutput.replace(/[^\d]/g, ""), 10);
          const maxPowerKw =
            Number.isFinite(parsedKw) && parsedKw >= 50 ? parsedKw : 50;
          const capacity = parseInt(tags.capacity ?? "2", 10);

          return {
            id: `osm-${el.id}`,
            name,
            operator,
            town: tags["addr:city"] || tags["addr:town"] || "",
            postcode: tags["addr:postcode"] || "",
            lat: hubLat,
            lng: hubLng,
            distanceMiles:
              Math.round(haversineMiles(lat, lng, hubLat, hubLng) * 10) / 10,
            maxPowerKw,
            totalPoints:
              Number.isFinite(capacity) && capacity > 0 ? capacity : 2,
            estimatedRatePence: inferOperatorRatePence(operator, name),
            caravanNote: inferCaravanNote(operator, name),
          };
        }
      )
      .filter((h: RouteChargerHub) => h.maxPowerKw >= 50)
      .sort(
        (a: RouteChargerHub, b: RouteChargerHub) =>
          b.maxPowerKw - a.maxPowerKw || a.distanceMiles - b.distanceMiles
      )
      .slice(0, 6);

    return NextResponse.json({ hubs, source: "openstreetmap" });
  } catch {
    return NextResponse.json({ hubs: [], source: "error" });
  }
}
