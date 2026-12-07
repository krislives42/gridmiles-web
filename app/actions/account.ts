"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";

export async function updateDisplayNameAction(displayName: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Not authenticated." };
  }

  const trimmed = displayName.trim();
  if (trimmed.length < 2 || trimmed.length > 40) {
    return {
      ok: false,
      error: "Display name must be between 2 and 40 characters.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: trimmed })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/account");
  return { ok: true };
}

export async function toggleSubmissionShareAction(
  submissionId: number,
  shareEnabled: boolean
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Not authenticated." };
  }

  const { error } = await supabase
    .from("efficiency_submissions")
    .update({ share_enabled: shareEnabled })
    .eq("id", submissionId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidateTag("efficiency", "max");
  revalidatePath("/account");
  return { ok: true };
}

export async function deletePendingSubmissionAction(submissionId: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Not authenticated." };
  }

  const { error } = await supabase
    .from("efficiency_submissions")
    .delete()
    .eq("id", submissionId)
    .eq("user_id", user.id)
    .eq("status", "pending");

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/account");
  return { ok: true };
}
