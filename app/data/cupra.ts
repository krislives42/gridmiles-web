import { Vehicle } from "../types/vehicle";

export const cupraVehicles: Vehicle[] = [
  {
    slug: "cupra-born-v3-e-boost",
    make: "Cupra",
    model: "Born",
    variant: "V3 e-Boost",

    bodyType: "Hatchback",

    price: 42995,
    estimatedUsedPrice: 26995,

    batterySize: 79,

    rangeWltp: 342,
    rangeReal: 285,

    efficiency: 3.6,

    acCharge: 11,
    dcCharge: 185,

    powerBhp: 326,
    torqueNm: 545,

    driveType: "RWD",

    towLimit: null,

    bootSpace: 385,

    seats: 5,

    year: 2025,

    acceleration062: 5.6,

    vehicleLength: 4324,
    vehicleWidth: 1809,
    vehicleHeight: 1540,
  },

  {
    slug: "cupra-tavascan-vz",
    make: "Cupra",
    model: "Tavascan",
    variant: "VZ",

    bodyType: "SUV",

    price: 53995,
    estimatedUsedPrice: 36995,

    batterySize: 77,

    rangeWltp: 321,
    rangeReal: 270,

    efficiency: 3.5,

    acCharge: 11,
    dcCharge: 135,

    powerBhp: 340,
    torqueNm: 679,

    driveType: "AWD",

    towLimit: 1200,

    bootSpace: 540,

    seats: 5,

    year: 2025,

    acceleration062: 5.6,

    vehicleLength: 4644,
    vehicleWidth: 1861,
    vehicleHeight: 1597,
  },
];