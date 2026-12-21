import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getRedirectBase(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin) return origin;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "https://www.gridmiles.co.uk";
}

function redirectToBusiness(request: Request, params: Record<string, string>) {
  const url = new URL("/business", getRedirectBase(request));
  url.hash = "enquiry";
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    // Honeypot check
    const website = String(formData.get("website") ?? "").trim();
    if (website) {
      return redirectToBusiness(request, { submitted: "1", ref: "ok" });
    }

    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      company: String(formData.get("company") ?? "").trim(),
      use_case: String(formData.get("useCase") ?? "fleet-tco").trim(),
      notes: String(formData.get("notes") ?? "").trim(),
    };

    if (!payload.name || !payload.email || !payload.company) {
      return redirectToBusiness(request, { error: "invalid" });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("[GridMiles /business enquiry] Missing Supabase env vars");
      return redirectToBusiness(request, { error: "save" });
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const ref = `GM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const { error: dbError } = await supabase.from("business_enquiries").insert({
      ref,
      name: payload.name,
      email: payload.email,
      company: payload.company,
      use_case: payload.use_case,
      notes: payload.notes || null,
    });

    if (dbError) {
      console.error("[GridMiles /business enquiry] Supabase insert failed:", dbError);
      return redirectToBusiness(request, { error: "save" });
    }

    // Optional Resend notification (isolated so email issues don't mask a saved lead)
    const resendKey = process.env.RESEND_API_KEY;
    const notifyTo = process.env.BUSINESS_ENQUIRY_TO_EMAIL;
    const notifyFrom = process.env.BUSINESS_ENQUIRY_FROM_EMAIL;

    if (resendKey && notifyTo && notifyFrom) {
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: notifyFrom,
          to: [notifyTo],
          subject: `New GridMiles B2B enquiry (${ref}) — ${payload.company}`,
          text: [
            `Ref: ${ref}`,
            `Name: ${payload.name}`,
            `Email: ${payload.email}`,
            `Company: ${payload.company}`,
            `Use case: ${payload.use_case}`,
            `Notes: ${payload.notes || "(none)"}`,
          ].join("\n"),
        }),
      }).catch((err) => {
        console.error("[GridMiles /business enquiry] Resend failed:", err);
      });
    }

    return redirectToBusiness(request, { submitted: "1", ref });
  } catch (err) {
    console.error("[GridMiles /business enquiry] Unhandled error:", err);
    return redirectToBusiness(request, { error: "save" });
  }
}

