import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const sourcePage = request.nextUrl.searchParams.get("src") ?? "unknown";
  const supabase = createPublicClient();

  const { data: charger, error } = await supabase
    .from("home_chargers")
    .select("id, official_url, affiliate_enabled, affiliate_url")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !charger) {
    return NextResponse.redirect(new URL("/calculator", request.url), 302);
  }

  const useAffiliate = Boolean(
    charger.affiliate_enabled && charger.affiliate_url
  );
  const destination = useAffiliate
    ? charger.affiliate_url!
    : charger.official_url;

  // Optional: log charger click intent too (if you add a charger_id column below)
  await supabase.from("affiliate_clicks").insert({
    charger_id: charger.id,
    source_page: sourcePage,
    was_affiliate: useAffiliate,
  });

  return NextResponse.redirect(destination, 302);
}
