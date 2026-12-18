export interface HomeCharger {
  id: string;
  slug: string;
  brand: string;
  name: string;
  power_kw: number;
  tethered_available: boolean;
  solar_compatible: boolean;
  tier: string;
  unit_price_gbp: number | null;
  typical_installed_gbp: number;
  grant_eligible_amount_gbp: number;
  compatible_tariff_slugs: string[];
  best_for: string | null;
  notes: string | null;
  official_url: string;
  last_verified_at?: string;
}