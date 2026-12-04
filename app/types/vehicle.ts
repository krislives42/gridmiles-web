import { ElectricCarGrantBand } from "@/app/lib/ukTaxConstants";

export interface Vehicle {
  slug: string;

  make: string;
  model: string;
  variant: string;

  bodyType:
    | "Hatchback"
    | "Saloon"
    | "Estate"
    | "SUV"
    | "Coupe"
    | "MPV"
    | "Pickup"
    | "Convertible"
    | null;

  price: number | null;
  estimatedUsedPrice: number | null;
  electricCarGrantBand: ElectricCarGrantBand;

  batterySize: number | null;

  rangeWltp: number | null;
  rangeReal: number | null;

  efficiency: number | null;

  acCharge: number | null;
  dcCharge: number | null;
  charging10to80Mins: number | null;

  powerBhp: number | null;
  torqueNm: number | null;

  driveType: "RWD" | "AWD" | "FWD" | null;

  towLimit: number | null;
  v2lCapable: boolean;
  heatPumpStandard: boolean;

  bootSpace: number | null;
  seats: number | null;

  insuranceGroup: number | null; // Legacy ABI 1-50 scale
  vehicleRiskRating: number | null; // Thatcham VRR 1-99 scale (new models post-Aug 2024)

  year: number | null;
  acceleration062: number | null;
  vehicleLength: number | null;
  vehicleWidth: number | null;
  vehicleHeight: number | null;
}
