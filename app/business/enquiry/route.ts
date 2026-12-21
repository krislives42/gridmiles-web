import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();

  const payload = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim(),
    useCase: String(formData.get("useCase") ?? "fleet-tco").trim(),
    notes: String(formData.get("notes") ?? "").trim(),
  };

  if (!payload.name || !payload.email || !payload.company) {
    return NextResponse.json(
      { error: "Name, work email, and company are required." },
      { status: 400 }
    );
  }

  // TODO: Insert into Supabase `business_enquiries` table and send Resend notification.
  console.info("[GridMiles /business enquiry]", payload);

  return NextResponse.redirect(new URL("/business?submitted=1", request.url), {
    status: 303,
  });
}
