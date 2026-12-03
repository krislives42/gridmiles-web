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

  batterySize: number | null;

  rangeWltp: number | null;
  rangeReal: number | null;

  efficiency: number | null;

  acCharge: number | null;
  dcCharge: number | null;

  powerBhp: number | null;
  torqueNm: number | null;

  driveType: "RWD" | "AWD" | "FWD" | null;

  towLimit: number | null;

  bootSpace: number | null;

  seats: number | null;

  year: number | null;
acceleration062: number | null;
vehicleLength: number | null;
vehicleWidth: number | null;
vehicleHeight: number | null;
}