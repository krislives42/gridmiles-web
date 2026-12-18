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

  const { data: tariff, error } = await supabase
    .from("tariffs")
    .select("id, official_url, affiliate_enabled, affiliate_url")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !tariff) {
    return NextResponse.redirect(new URL("/calculator", request.url), 302);
  }

  const useAffiliate = Boolean(tariff.affiliate_enabled && tariff.affiliate_url);
  const destination = useAffiliate ? tariff.affiliate_url! : tariff.official_url;

  // Fire-and-forget click log (doesn't block the redirect if it hiccups)
  await supabase.from("affiliate_clicks").insert({
    tariff_id: tariff.id,
    source_page: sourcePage,
    was_affiliate: useAffiliate,
  });

  return NextResponse.redirect(destination, 302);
}
