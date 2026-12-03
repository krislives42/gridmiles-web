import { Vehicle } from "../types/vehicle";

export const xpengVehicles: Vehicle[] = [
  {
    slug: "xpeng-g6-standard-range",
    make: "XPENG",
    model: "G6",
    variant: "Standard Range",

    bodyType: "SUV",

    price: 39980,
    estimatedUsedPrice: 25995,

    batterySize: 68.5,

    rangeWltp: 298,
    rangeReal: 255,

    efficiency: 3.8,

    acCharge: 11,
    dcCharge: 382,

    powerBhp: 251,
    torqueNm: 440,

    driveType: "RWD",

    towLimit: 1500,

    bootSpace: 571,

    seats: 5,

    year: 2025,

    acceleration062: 6.9,

    vehicleLength: 4758,
    vehicleWidth: 1920,
    vehicleHeight: 1650,
  },

  {
    slug: "xpeng-g6-long-range",
    make: "XPENG",
    model: "G6",
    variant: "Long Range",

    bodyType: "SUV",

    price: 44980,
    estimatedUsedPrice: 30995,

    batterySize: 87.5,

    rangeWltp: 354,
    rangeReal: 305,

    efficiency: 4.0,

    acCharge: 11,
    dcCharge: 280,

    powerBhp: 285,
    torqueNm: 440,

    driveType: "RWD",

    towLimit: 1500,

    bootSpace: 571,

    seats: 5,

    year: 2025,

    acceleration062: 6.2,

    vehicleLength: 4753,
    vehicleWidth: 1920,
    vehicleHeight: 1650,
  },
];