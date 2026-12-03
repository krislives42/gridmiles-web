import { Vehicle } from "../types/vehicle";

export const mgVehicles: Vehicle[] = [
  {
    slug: "mg-im5-long-range",

    make: "MG",
    model: "IM5",
    variant: "Long Range",

    bodyType: "Saloon",

    year: 2025,

    price: 39450,
    estimatedUsedPrice: 27995,

    batterySize: 75,

    rangeWltp: 441,
    rangeReal: 350,

    efficiency: 4.7,

    acCharge: 11,
    dcCharge: 300,

    powerBhp: 295,
    torqueNm: 450,

    acceleration062: 6.8,

    driveType: "RWD",

    towLimit: 1500,

    bootSpace: 457,

    seats: 5,

    vehicleLength: 4931,
    vehicleWidth: 1960,
    vehicleHeight: 1474,
  },

  {
    slug: "mg-im5-performance",

    make: "MG",
    model: "IM5",
    variant: "Performance",

    bodyType: "Saloon",

    year: 2025,

    price: 48495,
    estimatedUsedPrice: 34995,

    batterySize: 100,

    rangeWltp: 444,
    rangeReal: 340,

    efficiency: 4.4,

    acCharge: 11,
    dcCharge: 396,

    powerBhp: 742,
    torqueNm: 802,

    acceleration062: 3.2,

    driveType: "AWD",

    towLimit: 1500,

    bootSpace: 457,

    seats: 5,

    vehicleLength: 4931,
    vehicleWidth: 1960,
    vehicleHeight: 1474,
  },

  {
    slug: "mg-im6-long-range",

    make: "MG",
    model: "IM6",
    variant: "Long Range",

    bodyType: "SUV",

    year: 2025,

    price: 48495,
    estimatedUsedPrice: 34995,

    batterySize: 96.5,

    rangeWltp: 388,
    rangeReal: 295,

    efficiency: 4.0,

    acCharge: 11,
    dcCharge: 396,

    powerBhp: 402,
    torqueNm: 500,

    acceleration062: 5.4,

    driveType: "RWD",

    towLimit: 1500,

    bootSpace: 665,

    seats: 5,

    vehicleLength: 4904,
    vehicleWidth: 1988,
    vehicleHeight: 1669,
  },

  {
    slug: "mg-im6-performance",

    make: "MG",
    model: "IM6",
    variant: "Performance",

    bodyType: "SUV",

    year: 2025,

    price: 51495,
    estimatedUsedPrice: 37995,

    batterySize: 96.5,

    rangeWltp: 357,
    rangeReal: 270,

    efficiency: 3.7,

    acCharge: 11,
    dcCharge: 396,

    powerBhp: 751,
    torqueNm: 802,

    acceleration062: 3.5,

    driveType: "AWD",

    towLimit: 1500,

    bootSpace: 665,

    seats: 5,

    vehicleLength: 4904,
    vehicleWidth: 1988,
    vehicleHeight: 1669,
  },

  {
    slug: "mg-s5-ev-trophy-long-range",
    make: "MG",
    model: "S5 EV",
    variant: "Trophy Long Range",

    bodyType: "SUV",

    year: 2025,

    price: 33995,
    estimatedUsedPrice: 23995,

    batterySize: 64,

    rangeWltp: 298,
    rangeReal: 250,

    efficiency: 3.9,

    acCharge: 11,
    dcCharge: 139,

    powerBhp: 231,
    torqueNm: 350,

    driveType: "RWD",

    towLimit: 1500,

    bootSpace: 453,

    seats: 5,

    acceleration062: 6.3,

    vehicleLength: 4476,
    vehicleWidth: 1849,
    vehicleHeight: 1621,
  },

  {
    slug: "mg4-extended-range",
    make: "MG",
    model: "MG4",
    variant: "Extended Range",

    bodyType: "Hatchback",

    year: 2025,

    price: 33295,
    estimatedUsedPrice: 22995,

    batterySize: 77,

    rangeWltp: 323,
    rangeReal: 270,

    efficiency: 4.1,

    acCharge: 11,
    dcCharge: 144,

    powerBhp: 245,
    torqueNm: 350,

    driveType: "RWD",

    towLimit: 500,

    bootSpace: 363,

    seats: 5,

    acceleration062: 6.5,

    vehicleLength: 4287,
    vehicleWidth: 1836,
    vehicleHeight: 1504,
  },

  {
    slug: "mg4-xpower",
    make: "MG",
    model: "MG4",
    variant: "XPower",

    bodyType: "Hatchback",

    year: 2025,

    price: 36995,
    estimatedUsedPrice: 26995,

    batterySize: 64,

    rangeWltp: 239,
    rangeReal: 210,

    efficiency: 3.3,

    acCharge: 11,
    dcCharge: 144,

    powerBhp: 429,
    torqueNm: 600,

    driveType: "AWD",

    towLimit: 500,

    bootSpace: 363,

    seats: 5,

    acceleration062: 3.8,

    vehicleLength: 4287,
    vehicleWidth: 1836,
    vehicleHeight: 1516,
  },

  {
    slug: "mg-cyberster-trophy",
    make: "MG",
    model: "Cyberster",
    variant: "Trophy",

    bodyType: "Convertible",

    price: 54995,
    estimatedUsedPrice: 39995,

    batterySize: 77,

    rangeWltp: 316,
    rangeReal: 265,

    efficiency: 3.4,

    acCharge: 11,
    dcCharge: 144,

    powerBhp: 340,
    torqueNm: 475,

    driveType: "RWD",

    towLimit: null,

    bootSpace: 249,

    seats: 2,

    year: 2025,

    acceleration062: 5.0,

    vehicleLength: 4535,
    vehicleWidth: 1913,
    vehicleHeight: 1329,
  },

  {
    slug: "mg-cyberster-gt",
    make: "MG",
    model: "Cyberster",
    variant: "GT",

    bodyType: "Convertible",

    price: 59995,
    estimatedUsedPrice: 44995,

    batterySize: 77,

    rangeWltp: 276,
    rangeReal: 235,

    efficiency: 3.0,

    acCharge: 11,
    dcCharge: 144,

    powerBhp: 503,
    torqueNm: 725,

    driveType: "AWD",

    towLimit: null,

    bootSpace: 249,

    seats: 2,

    year: 2025,

    acceleration062: 3.2,

    vehicleLength: 4535,
    vehicleWidth: 1913,
    vehicleHeight: 1329,
  },
];