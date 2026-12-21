import { NextResponse } from "next/server";
import {
  insertBusinessEnquiry,
  parseBusinessUseCase,
  parseOptionalInt,
} from "../../../lib/business/enquiries";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  let raw: Record<string, unknown> = {};

  if (contentType.includes("application/json")) {
    raw = (await request.json()) as Record<string, unknown>;
  } else {
    const formData = await request.formData();
    raw = Object.fromEntries(formData.entries());
  }

  // Honeypot field for simple bot filtering
  if (String(raw.website ?? "").trim().length > 0) {
    return NextResponse.redirect(new URL("/business?submitted=1", request.url), {
      status: 303,
    });
  }

  const fullName = String(raw.name ?? raw.full_name ?? "").trim();
  const workEmail = String(raw.email ?? raw.work_email ?? "").trim();
  const companyName = String(raw.company ?? raw.company_name ?? "").trim();
  const useCase = parseBusinessUseCase(raw.useCase ?? raw.use_case);
  const fleetSize = parseOptionalInt(raw.fleetSize ?? raw.fleet_size, 500000);
  const monthlyEmbedViews = parseOptionalInt(
    raw.monthlyEmbedViews ?? raw.monthly_embed_views,
    100000000
  );
  const notes = String(raw.notes ?? "").trim() || null;

  if (!fullName || !workEmail || !companyName || !isValidEmail(workEmail)) {
    if (contentType.includes("application/json")) {
      return NextResponse.json(
        { error: "Please provide a valid name, work email, and company." },
        { status: 400 }
      );
    }
    return NextResponse.redirect(new URL("/business?error=invalid#enquiry", request.url), {
      status: 303,
    });
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "gridmiles.co.uk";
  const sourceDomain = host.includes("gridmiles.uk") ? "gridmiles.uk" : "gridmiles.co.uk";

  try {
    const record = await insertBusinessEnquiry({
      fullName,
      workEmail,
      companyName,
      useCase,
      fleetSize,
      monthlyEmbedViews,
      notes,
      sourceDomain,
      sourcePath: "/business",
    });

    if (contentType.includes("application/json")) {
      return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
    }

    return NextResponse.redirect(
      new URL(`/business?submitted=1&ref=${record.id}#enquiry`, request.url),
      { status: 303 }
    );
  } catch (err) {
    console.error("[/api/business/enquiry] insert failed", err);

    if (contentType.includes("application/json")) {
      return NextResponse.json(
        { error: "Could not save your enquiry right now." },
        { status: 500 }
      );
    }

    return NextResponse.redirect(new URL("/business?error=server#enquiry", request.url), {
      status: 303,
    });
  }
}
