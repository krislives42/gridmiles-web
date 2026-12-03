import { Vehicle } from "../types/vehicle";

export const lexusVehicles: Vehicle[] = [
  {
    slug: "lexus-rz-450e-takumi",
    make: "Lexus",
    model: "RZ",
    variant: "450e Takumi",

    bodyType: "SUV",

    price: 67995,
    estimatedUsedPrice: 42995,

    batterySize: 71.4,

    rangeWltp: 272,
    rangeReal: 230,

    efficiency: 3.2,

    acCharge: 11,
    dcCharge: 150,

    powerBhp: 313,
    torqueNm: 435,

    driveType: "AWD",

    towLimit: 750,

    bootSpace: 522,

    seats: 5,

    year: 2025,

    acceleration062: 5.6,

    vehicleLength: 4805,
    vehicleWidth: 1895,
    vehicleHeight: 1635,
  },

  {
    slug: "lexus-rz-300e-premium",
    make: "Lexus",
    model: "RZ",
    variant: "300e Premium",

    bodyType: "SUV",

    price: 55995,
    estimatedUsedPrice: 34995,

    batterySize: 71.4,

    rangeWltp: 298,
    rangeReal: 250,

    efficiency: 3.5,

    acCharge: 11,
    dcCharge: 150,

    powerBhp: 204,
    torqueNm: 266,

    driveType: "FWD",

    towLimit: 750,

    bootSpace: 522,

    seats: 5,

    year: 2025,

    acceleration062: 8.0,

    vehicleLength: 4805,
    vehicleWidth: 1895,
    vehicleHeight: 1635,
  },
];