import { Vehicle } from "../types/vehicle";

export const teslaVehicles: Vehicle[] = [
  {
    slug: "tesla-model-3-rwd",
    make: "Tesla",
    model: "Model 3",
    variant: "RWD",

    bodyType: "Saloon",

    price: 39990,

    batterySize: 60,

    rangeWltp: 344,
    rangeReal: 285,

    efficiency: 4.7,

    acCharge: 11,
    dcCharge: 170,

    powerBhp: 283,
    torqueNm: 420,

    driveType: "RWD",

    towLimit: 1000,

    bootSpace: 594,

    seats: 5,

    year: 2025,

    acceleration062: 6.1,

    vehicleLength: 4720,
    vehicleWidth: 1848,
    vehicleHeight: 1441,
  },

  {
    slug: "tesla-model-y-rwd",
    make: "Tesla",
    model: "Model Y",
    variant: "RWD",

    bodyType: "SUV",

    price: 44990,

    batterySize: 75,

    rangeWltp: 387,
    rangeReal: 315,

    efficiency: 4.2,

    acCharge: 11,
    dcCharge: 250,

    powerBhp: 295,
    torqueNm: 420,

    driveType: "RWD",

    towLimit: 1600,

    bootSpace: 854,

    seats: 5,

    year: 2025,

    acceleration062: 5.9,

    vehicleLength: 4790,
    vehicleWidth: 1921,
    vehicleHeight: 1624,
  },
];