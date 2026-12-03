import { Vehicle } from "../types/vehicle";

export const nissanVehicles: Vehicle[] = [
  {
    slug: "nissan-ariya-advance",
    make: "Nissan",
    model: "Ariya",
    variant: "Advance",

    bodyType: "SUV",

    price: 43995,
    estimatedUsedPrice: 27995,

    batterySize: 63,

    rangeWltp: 250,
    rangeReal: 215,

    efficiency: 3.9,

    acCharge: 22,
    dcCharge: 130,

    powerBhp: 217,
    torqueNm: 300,

    driveType: "FWD",

    towLimit: 750,

    bootSpace: 468,

    seats: 5,

    year: 2025,

    acceleration062: 7.5,

    vehicleLength: 4595,
    vehicleWidth: 1850,
    vehicleHeight: 1660,
  },

  {
    slug: "nissan-ariya-evolve-awd",
    make: "Nissan",
    model: "Ariya",
    variant: "Evolve AWD",

    bodyType: "SUV",

    price: 54995,
    estimatedUsedPrice: 34995,

    batterySize: 87,

    rangeWltp: 322,
    rangeReal: 275,

    efficiency: 3.6,

    acCharge: 22,
    dcCharge: 130,

    powerBhp: 306,
    torqueNm: 600,

    driveType: "AWD",

    towLimit: 1500,

    bootSpace: 415,

    seats: 5,

    year: 2025,

    acceleration062: 5.7,

    vehicleLength: 4595,
    vehicleWidth: 1850,
    vehicleHeight: 1660,
  },

  {
    slug: "nissan-leaf-eplus",
    make: "Nissan",
    model: "Leaf",
    variant: "e+",

    bodyType: "Hatchback",

    price: 37995,
    estimatedUsedPrice: 19995,

    batterySize: 62,

    rangeWltp: 239,
    rangeReal: 200,

    efficiency: 3.8,

    acCharge: 6.6,
    dcCharge: 100,

    powerBhp: 217,
    torqueNm: 340,

    driveType: "FWD",

    towLimit: null,

    bootSpace: 435,

    seats: 5,

    year: 2025,

    acceleration062: 6.9,

    vehicleLength: 4490,
    vehicleWidth: 1788,
    vehicleHeight: 1540,
  },
];