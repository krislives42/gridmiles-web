"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";

export async function revalidateVehicleCache(slugs?: string[]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  revalidateTag("vehicles", "max");

  if (slugs && slugs.length > 0) {
    for (const slug of slugs) {
      revalidateTag(`vehicle:${slug}`, "max");
    }
  }
}
