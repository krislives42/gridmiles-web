"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";
import type { BayAccessSummary, BayAccessType } from "@/app/lib/towingCorridors";

const VALID_BAY_ACCESS: BayAccessType[] = [
  "drive_through",
  "pull_alongside",
  "must_unhitch",
];

export interface SubmitChargerBayInput {
  hubKey: string;
  hubName: string;
  operator?: string | null;
  postcode?: string | null;
  lat?: number | null;
  lng?: number | null;
  bayAccess: BayAccessType;
  outfitLengthM?: number | null;
  notes?: string | null;
}

export async function submitChargerBayReportAction(
  input: SubmitChargerBayInput
): Promise<{ ok: boolean; error?: string }> {
  const hubKey = input.hubKey?.trim();
  const hubName = input.hubName?.trim();

  if (!hubKey || !hubName) {
    return { ok: false, error: "Invalid charging hub selected." };
  }

  if (!VALID_BAY_ACCESS.includes(input.bayAccess)) {
    return { ok: false, error: "Please select a valid bay access type." };
  }

  let outfitLengthM: number | null = null;
  if (
    input.outfitLengthM !== undefined &&
    input.outfitLengthM !== null &&
    String(input.outfitLengthM).trim() !== ""
  ) {
    const parsed = Number(input.outfitLengthM);
    if (!Number.isFinite(parsed) || parsed < 4 || parsed > 18) {
      return {
        ok: false,
        error: "Outfit length must be between 4.0 and 18.0 metres.",
      };
    }
    outfitLengthM = Math.round(parsed * 10) / 10;
  }

  const trimmedNotes = input.notes?.trim() ? input.notes.trim().slice(0, 240) : null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("charger_bay_reports").insert([
    {
      hub_key: hubKey,
      hub_name: hubName,
      operator: input.operator?.trim() || null,
      postcode: input.postcode?.trim() || null,
      lat: typeof input.lat === "number" ? input.lat : null,
      lng: typeof input.lng === "number" ? input.lng : null,
      bay_access: input.bayAccess,
      outfit_length_m: outfitLengthM,
      notes: trimmedNotes,
      user_id: user?.id ?? null,
    },
  ]);

  if (error) {
    return {
      ok: false,
      error: "Could not save your bay access report right now. Please try again.",
    };
  }

  revalidatePath("/route-estimator");
  return { ok: true };
}

export async function getChargerBaySummariesAction(
  hubKeys: string[]
): Promise<Record<string, BayAccessSummary>> {
  if (!hubKeys || hubKeys.length === 0) return {};

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("charger_bay_reports")
    .select("hub_key, bay_access, notes, created_at")
    .in("hub_key", hubKeys)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error || !data) return {};

  const grouped: Record<string, BayAccessSummary> = {};

  for (const row of data) {
    const key = row.hub_key as string;
    const access = row.bay_access as BayAccessType;

    if (!grouped[key]) {
      grouped[key] = {
        hubKey: key,
        consensus: null,
        driveThroughCount: 0,
        pullAlongsideCount: 0,
        mustUnhitchCount: 0,
        totalReports: 0,
        latestNote: null,
      };
    }

    const entry = grouped[key];
    entry.totalReports += 1;
    if (access === "drive_through") entry.driveThroughCount += 1;
    else if (access === "pull_alongside") entry.pullAlongsideCount += 1;
    else if (access === "must_unhitch") entry.mustUnhitchCount += 1;

    if (!entry.latestNote && row.notes) {
      entry.latestNote = String(row.notes);
    }
  }

  for (const entry of Object.values(grouped)) {
    const counts: [BayAccessType, number][] = [
      ["drive_through", entry.driveThroughCount],
      ["pull_alongside", entry.pullAlongsideCount],
      ["must_unhitch", entry.mustUnhitchCount],
    ];
    counts.sort((a, b) => b[1] - a[1]);
    if (counts[0][1] > 0) {
      entry.consensus = counts[0][0];
    }
  }

  return grouped;
}
