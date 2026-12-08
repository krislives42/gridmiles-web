"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    throw new Error("Forbidden");
  }

  return { supabase, user };
}

export async function revalidateVehicleCache(slugs?: string[]) {
  await assertAdmin();

  revalidateTag("vehicles", "max");

  if (slugs && slugs.length > 0) {
    for (const slug of slugs) {
      revalidateTag(`vehicle:${slug}`, "max");
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/vehicles");
}

export async function revalidatePlatformCachesAction(formData: FormData) {
  await assertAdmin();

  const target = String(formData.get("target") ?? "all");

  if (target === "vehicles" || target === "all") {
    revalidateTag("vehicles", "max");
  }

  if (target === "efficiency" || target === "all") {
    revalidateTag("efficiency", "max");
  }

  revalidatePath("/admin");
  revalidatePath("/vehicle-hub");
  revalidatePath("/recommend");
  revalidatePath("/company-car-bik");
}
