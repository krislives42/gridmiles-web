import { Vehicle } from "../types/vehicle";

export const kiaVehicles: Vehicle[] = [
  {
    slug: "kia-ev6-air",
    make: "Kia",
    model: "EV6",
    variant: "Air",

    bodyType: "SUV",

    price: 45385,

    batterySize: 84,

    rangeWltp: 361,
    rangeReal: 300,

    efficiency: 3.6,

    acCharge: 11,
    dcCharge: 258,

    powerBhp: 225,
    torqueNm: 350,

    driveType: "RWD",

    towLimit: 1800,

    bootSpace: 490,

    seats: 5,

    year: 2025,

    acceleration062: 7.7,

    vehicleLength: 4695,
    vehicleWidth: 1880,
    vehicleHeight: 1550,
  },

  {
    slug: "kia-ev9-gt-line",
    make: "Kia",
    model: "EV9",
    variant: "GT-Line",

    bodyType: "SUV",

    price: 73995,

    batterySize: 99.8,

    rangeWltp: 313,
    rangeReal: 260,

    efficiency: 2.8,

    acCharge: 11,
    dcCharge: 210,

    powerBhp: 379,
    torqueNm: 700,

    driveType: "AWD",

    towLimit: 2500,

    bootSpace: 828,

    seats: 7,

    year: 2025,

    acceleration062: 5.3,

    vehicleLength: 5010,
    vehicleWidth: 1980,
    vehicleHeight: 1780,
  },
];