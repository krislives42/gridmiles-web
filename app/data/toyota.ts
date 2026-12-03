import { Vehicle } from "../types/vehicle";

export const toyotaVehicles: Vehicle[] = [
  {
    slug: "toyota-bz4x-vision-awd",
    make: "Toyota",
    model: "bZ4X",
    variant: "Vision AWD",

    bodyType: "SUV",

    price: 49995,
    estimatedUsedPrice: 31995,

    batterySize: 73.1,

    rangeWltp: 286,
    rangeReal: 240,

    efficiency: 3.3,

    acCharge: 11,
    dcCharge: 150,

    powerBhp: 218,
    torqueNm: 337,

    driveType: "AWD",

    towLimit: 1500,

    bootSpace: 452,

    seats: 5,

    year: 2025,

    acceleration062: 6.9,

    vehicleLength: 4690,
    vehicleWidth: 1860,
    vehicleHeight: 1650,
  },

  {
    slug: "toyota-bz4x-motion",
    make: "Toyota",
    model: "bZ4X",
    variant: "Motion",

    bodyType: "SUV",

    price: 42995,
    estimatedUsedPrice: 27995,

    batterySize: 73.1,

    rangeWltp: 317,
    rangeReal: 265,

    efficiency: 3.6,

    acCharge: 11,
    dcCharge: 150,

    powerBhp: 204,
    torqueNm: 266,

    driveType: "FWD",

    towLimit: 750,

    bootSpace: 452,

    seats: 5,

    year: 2025,

    acceleration062: 7.5,

    vehicleLength: 4690,
    vehicleWidth: 1860,
    vehicleHeight: 1650,
  },
];