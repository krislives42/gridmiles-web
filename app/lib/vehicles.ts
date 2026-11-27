export const vehicles = {
  "Tesla Model Y RWD": {
    efficiency: 4.2,
    battery: 60,
    range: 283,
    vehicleType: "SUV",
  },

  "Tesla Model Y Long Range": {
    efficiency: 4.0,
    battery: 75,
    range: 387,
    vehicleType: "SUV",
  },

  "Tesla Model 3 RWD": {
    efficiency: 4.8,
    battery: 60,
    range: 344,
    vehicleType: "Saloon",
  },

  "Tesla Model 3 Long Range": {
    efficiency: 4.5,
    battery: 75,
    range: 436,
    vehicleType: "Saloon",
  },

  "Kia EV3": {
    efficiency: 4.6,
    battery: 81,
    range: 375,
    vehicleType: "SUV",
  },

  "Kia EV6": {
    efficiency: 4.0,
    battery: 77,
    range: 328,
    vehicleType: "SUV",
  },

  "MG4": {
    efficiency: 4.2,
    battery: 64,
    range: 281,
    vehicleType: "Hatchback",
  },

  "MG IM5 Long Range": {
    efficiency: 4.3,
    battery: 100,
    range: 440,
    vehicleType: "Saloon",
  },

  "MG IM5 Performance": {
    efficiency: 3.8,
    battery: 100,
    range: 357,
    vehicleType: "Saloon",
  },

  "MG IM6 Long Range": {
    efficiency: 4.1,
    battery: 100,
    range: 388,
    vehicleType: "SUV",
  },

  "MG IM6 Performance": {
    efficiency: 3.6,
    battery: 100,
    range: 317,
    vehicleType: "SUV",
  },

  "BYD Seal": {
    efficiency: 4.0,
    battery: 82,
    range: 354,
    vehicleType: "Saloon",
  },

  "BYD Sealion 7": {
    efficiency: 3.6,
    battery: 91,
    range: 312,
    vehicleType: "SUV",
  },

  "Polestar 2": {
    efficiency: 3.7,
    battery: 82,
    range: 406,
    vehicleType: "Fastback",
  },

  "Hyundai Ioniq 5": {
    efficiency: 4.1,
    battery: 77,
    range: 354,
    vehicleType: "SUV",
  },

  "Hyundai Kona": {
    efficiency: 4.8,
    battery: 65,
    range: 319,
    vehicleType: "SUV",
  },

  "BMW i4": {
    efficiency: 4.2,
    battery: 81,
    range: 365,
    vehicleType: "Gran Coupe",
  },

  "BMW iX1": {
    efficiency: 3.8,
    battery: 66,
    range: 272,
    vehicleType: "SUV",
  },

  "VW ID.3": {
    efficiency: 4.2,
    battery: 77,
    range: 347,
    vehicleType: "Hatchback",
  },

  "VW ID.4": {
    efficiency: 3.9,
    battery: 77,
    range: 336,
    vehicleType: "SUV",
  },

  "Audi Q4 e-tron": {
    efficiency: 3.8,
    battery: 77,
    range: 316,
    vehicleType: "SUV",
  },

  "Mercedes CLA EV": {
    efficiency: 5.0,
    battery: 85,
    range: 492,
    vehicleType: "Saloon",
  },

  "Skoda Enyaq": {
    efficiency: 4.0,
    battery: 77,
    range: 357,
    vehicleType: "SUV",
  },
} as const;

export type VehicleName = keyof typeof vehicles;