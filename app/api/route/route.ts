import { NextRequest, NextResponse } from "next/server";

interface ResolvedPoint {
  label: string;
  lat: number;
  lng: number;
}

const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

async function resolveLocation(query: string): Promise<ResolvedPoint | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // 1. Try Postcodes.io first if it looks like a full UK postcode
  if (UK_POSTCODE_REGEX.test(trimmed)) {
    const cleanPostcode = trimmed.replace(/\s+/g, "");
    const res = await fetch(
      `https://api.postcodes.io/postcodes/${encodeURIComponent(cleanPostcode)}`,
      { next: { revalidate: 86400 } }
    );

    if (res.ok) {
      const data = await res.json();
      if (data.status === 200 && data.result) {
        const district =
          data.result.admin_district || data.result.parliamentary_constituency;
        return {
          label: district
            ? `${data.result.postcode} (${district})`
            : data.result.postcode,
          lat: data.result.latitude,
          lng: data.result.longitude,
        };
      }
    }
  }

  // 2. Fallback to OpenStreetMap Nominatim scoped to the UK for towns / places / outcodes
  const nomUrl = new URL("https://nominatim.openstreetmap.org/search");
  nomUrl.searchParams.set("q", trimmed);
  nomUrl.searchParams.set("countrycodes", "gb");
  nomUrl.searchParams.set("format", "jsonv2");
  nomUrl.searchParams.set("limit", "1");

  const nomRes = await fetch(nomUrl.toString(), {
    headers: {
      "User-Agent": "GridMiles-UK-EV-Planner/1.0 (https://gridmiles.co.uk)",
    },
    next: { revalidate: 86400 },
  });

  if (!nomRes.ok) return null;

  const nomData = await nomRes.json();
  if (!Array.isArray(nomData) || nomData.length === 0) return null;

  const topMatch = nomData[0];
  const shortLabel =
    typeof topMatch.display_name === "string"
      ? topMatch.display_name.split(",").slice(0, 2).join(",").trim()
      : trimmed;

  return {
    label: shortLabel,
    lat: parseFloat(topMatch.lat),
    lng: parseFloat(topMatch.lon),
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fromQuery = searchParams.get("from") ?? "";
  const toQuery = searchParams.get("to") ?? "";

  if (!fromQuery.trim() || !toQuery.trim()) {
    return NextResponse.json(
      { error: "Please enter both a start and destination postcode or town." },
      { status: 400 }
    );
  }

  try {
    const [origin, destination] = await Promise.all([
      resolveLocation(fromQuery),
      resolveLocation(toQuery),
    ]);

    if (!origin) {
      return NextResponse.json(
        {
          error: `Could not find "${fromQuery}". Try a full UK postcode (e.g. MK3 5AE) or UK town name.`,
        },
        { status: 404 }
      );
    }

    if (!destination) {
      return NextResponse.json(
        {
          error: `Could not find "${toQuery}". Try a full UK postcode (e.g. DT6 6AR) or UK town name.`,
        },
        { status: 404 }
      );
    }

    // Query OSRM public driving router for UK road distance & GeoJSON polyline
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

    const osrmRes = await fetch(osrmUrl, {
      headers: {
        "User-Agent": "GridMiles-UK-EV-Planner/1.0 (https://gridmiles.co.uk)",
      },
      next: { revalidate: 3600 },
    });

    if (!osrmRes.ok) {
      return NextResponse.json(
        {
          error:
            "Routing service is temporarily busy. Please try again or enter mileage manually.",
        },
        { status: 502 }
      );
    }

    const osrmData = await osrmRes.json();
    const primaryRoute = osrmData?.routes?.[0];

    if (!primaryRoute || typeof primaryRoute.distance !== "number") {
      return NextResponse.json(
        {
          error:
            "No drivable UK road route could be calculated between those two locations.",
        },
        { status: 422 }
      );
    }

    // Convert metres to miles and seconds to minutes
    const distanceMiles = Math.max(
      1,
      Math.round(primaryRoute.distance * 0.000621371)
    );
    const durationMinutes = Math.max(
      1,
      Math.round((primaryRoute.duration ?? 0) / 60)
    );

    return NextResponse.json({
      origin,
      destination,
      distanceMiles,
      durationMinutes,
      geometry: primaryRoute.geometry ?? null,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Unexpected error calculating UK route. You can still enter trip mileage manually.",
      },
      { status: 500 }
    );
  }
}
