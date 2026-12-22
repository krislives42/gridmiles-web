import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export const dynamic = "force-dynamic";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase environment variables");
  }

  return createClient(url, key);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, url, category, message } = body ?? {};

    const supabase = getSupabase();

    const { error } = await supabase.from("feedback").insert({
      name,
      email,
      url,
      category,
      message,
      status: "new",
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: "onboarding@resend.dev",
        to: "kristopher.hackett@outlook.com",
        subject: `GridMiles Feedback | ${String(category ?? "General")}`,
        html: `
          <h2>New Feedback Received</h2>
          <p><strong>Name:</strong> ${escapeHtml(String(name || "Not Provided"))}</p>
          <p><strong>Email:</strong> ${escapeHtml(String(email || "Not Provided"))}</p>
          <p><strong>Category:</strong> ${escapeHtml(String(category || "Not Provided"))}</p>
          <p><strong>Related URL:</strong> ${escapeHtml(String(url || "Not Provided"))}</p>
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(String(message || ""))}</p>
          <p><strong>Submitted:</strong> ${new Date().toLocaleString("en-GB")}</p>
        `,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
