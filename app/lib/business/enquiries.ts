import { createSupabaseAdminClient } from "../../lib/supabase/admin";

export type BusinessUseCase =
  | "fleet-tco"
  | "caravan-tow"
  | "embed-widget"
  | "api-data";

export interface CreateBusinessEnquiryInput {
  fullName: string;
  workEmail: string;
  companyName: string;
  useCase: BusinessUseCase;
  fleetSize?: number | null;
  monthlyEmbedViews?: number | null;
  notes?: string | null;
  sourceDomain?: string;
  sourcePath?: string;
}

export interface BusinessEnquiryRecord {
  id: string;
  created_at: string;
  full_name: string;
  work_email: string;
  company_name: string;
  use_case: BusinessUseCase;
  fleet_size: number | null;
  monthly_embed_views: number | null;
  notes: string | null;
  source_domain: string;
  source_path: string;
  status: string;
}

const ALLOWED_USE_CASES = new Set<BusinessUseCase>([
  "fleet-tco",
  "caravan-tow",
  "embed-widget",
  "api-data",
]);

export function parseBusinessUseCase(value: unknown): BusinessUseCase {
  const normalized = String(value ?? "").trim() as BusinessUseCase;
  return ALLOWED_USE_CASES.has(normalized) ? normalized : "fleet-tco";
}

export function parseOptionalInt(value: unknown, max: number): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.min(max, Math.trunc(num));
}

export async function insertBusinessEnquiry(
  input: CreateBusinessEnquiryInput
): Promise<BusinessEnquiryRecord> {
  const supabase = createSupabaseAdminClient();

  const { data, error } = await supabase
    .from("business_enquiries")
    .insert({
      full_name: input.fullName.trim(),
      work_email: input.workEmail.trim().toLowerCase(),
      company_name: input.companyName.trim(),
      use_case: input.useCase,
      fleet_size: input.fleetSize ?? null,
      monthly_embed_views: input.monthlyEmbedViews ?? null,
      notes: input.notes?.trim() ? input.notes.trim() : null,
      source_domain: input.sourceDomain ?? "gridmiles.co.uk",
      source_path: input.sourcePath ?? "/business",
      status: "new",
    })
    .select(
      "id, created_at, full_name, work_email, company_name, use_case, fleet_size, monthly_embed_views, notes, source_domain, source_path, status"
    )
    .single();

  if (error) {
    throw new Error(`Failed to save business enquiry: ${error.message}`);
  }

  return data as BusinessEnquiryRecord;
}

export async function markEnquiryNotificationStatus(
  id: string,
  sent: boolean,
  errorMessage?: string
): Promise<void> {
  const supabase = createSupabaseAdminClient();

  await supabase
    .from("business_enquiries")
    .update({
      notification_sent_at: sent ? new Date().toISOString() : null,
      notification_error: sent ? null : (errorMessage ?? "Unknown email error").slice(0, 1000),
    })
    .eq("id", id);
}
