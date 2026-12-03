import { Vehicle } from "../types/vehicle";

export const renaultVehicles: Vehicle[] = [
  {
    slug: "renault-5-e-tech-comfort-range",
    make: "Renault",
    model: "5 E-Tech",
    variant: "Comfort Range",

    bodyType: "Hatchback",

    price: 28995,
    estimatedUsedPrice: 18995,

    batterySize: 52,

    rangeWltp: 252,
    rangeReal: 215,

    efficiency: 4.1,

    acCharge: 11,
    dcCharge: 100,

    powerBhp: 150,
    torqueNm: 245,

    driveType: "FWD",

    towLimit: null,

    bootSpace: 326,

    seats: 5,

    year: 2025,

    acceleration062: 8.0,

    vehicleLength: 3922,
    vehicleWidth: 1774,
    vehicleHeight: 1498,
  },

  {
    slug: "renault-scenic-e-tech-long-range",
    make: "Renault",
    model: "Scenic E-Tech",
    variant: "Long Range",

    bodyType: "SUV",

    price: 40995,
    estimatedUsedPrice: 27995,

    batterySize: 87,

    rangeWltp: 379,
    rangeReal: 320,

    efficiency: 4.0,

    acCharge: 22,
    dcCharge: 150,

    powerBhp: 220,
    torqueNm: 300,

    driveType: "FWD",

    towLimit: 1100,

    bootSpace: 545,

    seats: 5,

    year: 2025,

    acceleration062: 7.9,

    vehicleLength: 4470,
    vehicleWidth: 1864,
    vehicleHeight: 1571,
  },

  {
    slug: "renault-megane-e-tech",
    make: "Renault",
    model: "Megane E-Tech",
    variant: "Techno",

    bodyType: "Hatchback",

    price: 36995,
    estimatedUsedPrice: 24995,

    batterySize: 60,

    rangeWltp: 285,
    rangeReal: 240,

    efficiency: 4.0,

    acCharge: 22,
    dcCharge: 130,

    powerBhp: 220,
    torqueNm: 300,

    driveType: "FWD",

    towLimit: 900,

    bootSpace: 440,

    seats: 5,

    year: 2025,

    acceleration062: 7.4,

    vehicleLength: 4200,
    vehicleWidth: 1783,
    vehicleHeight: 1505,
  },
];