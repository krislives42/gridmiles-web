import type { Vehicle } from "@/app/types/vehicle";
import type { VehicleEfficiencySummary } from "@/app/lib/efficiency";

export interface BusinessTowVehicle {
  slug: string;
  make: string;
  label: string;
  batteryKwh: number;
  efficiencyMiPerKwh: number;
  towLimitKg: number;
  rangeRealMiles: number | null;
  isCommunityBacked: boolean;
}

export function mapVehiclesForBusinessDemo(
  vehicles: Vehicle[],
  summaries: Record<string, VehicleEfficiencySummary> = {}
): BusinessTowVehicle[] {
  return vehicles
    .filter((v) => {
      const towLimit = v.towLimit ?? 0;
      const summary = summaries[v.slug];
      const communityAvg = summary?.soloAverage ?? summary?.overallAverage ?? null;
      const efficiency = communityAvg ?? v.efficiency ?? 0;

      return towLimit > 0 && (v.batterySize ?? 0) > 0 && efficiency > 0;
    })
    .map((v) => {
      const summary = summaries[v.slug];
      const communityAvg = summary?.soloAverage ?? summary?.overallAverage ?? null;
      const efficiency = communityAvg ?? v.efficiency ?? 3.6;

      return {
        slug: v.slug,
        make: v.make,
        label: `${v.make} ${v.model}${v.variant ? ` ${v.variant}` : ""}`.trim(),
        batteryKwh: Number(v.batterySize),
        efficiencyMiPerKwh: Number(efficiency.toFixed(2)),
        towLimitKg: Number(v.towLimit),
        rangeRealMiles: v.rangeReal ?? null,
        isCommunityBacked: communityAvg !== null,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}
