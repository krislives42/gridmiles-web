import { Vehicle } from "../types/vehicle";

export const hyundaiVehicles: Vehicle[] = [
  {
    slug: "hyundai-ioniq-5-premium",
    make: "Hyundai",
    model: "IONIQ 5",
    variant: "Premium",

    bodyType: "SUV",

    price: 43495,

    batterySize: 84,

    rangeWltp: 354,
    rangeReal: 295,

    efficiency: 3.5,

    acCharge: 11,
    dcCharge: 260,

    powerBhp: 229,
    torqueNm: 350,

    driveType: "RWD",

    towLimit: 1600,

    bootSpace: 520,

    seats: 5,

    year: 2025,

    acceleration062: 7.5,

    vehicleLength: 4655,
    vehicleWidth: 1890,
    vehicleHeight: 1605,
  },

  {
    slug: "hyundai-ioniq-5-n",
    make: "Hyundai",
    model: "IONIQ 5",
    variant: "N",

    bodyType: "SUV",

    price: 65995,

    batterySize: 84,

    rangeWltp: 278,
    rangeReal: 235,

    efficiency: 2.8,

    acCharge: 11,
    dcCharge: 260,

    powerBhp: 641,
    torqueNm: 740,

    driveType: "AWD",

    towLimit: 1600,

    bootSpace: 480,

    seats: 5,

    year: 2025,

    acceleration062: 3.4,

    vehicleLength: 4715,
    vehicleWidth: 1940,
    vehicleHeight: 1585,
  },
];