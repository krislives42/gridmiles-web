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

export async function moderateSubmissionAction(
  submissionId: number,
  vehicleSlug: string,
  decision: "approved" | "rejected"
) {
  const { supabase, user } = await assertAdmin();

  const { error } = await supabase
    .from("efficiency_submissions")
    .update({
      status: decision,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    })
    .eq("id", submissionId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/admin/submissions");
  revalidatePath("/account");

  // Revalidate on both approval and rejection so overturned approvals drop out immediately
  revalidateTag("efficiency", "max");
  revalidateTag(`efficiency:${vehicleSlug}`, "max");

  return { ok: true };
}

