export const tariffs = {
  "E.ON Next Drive": {
    supplier: "E.ON",
    dayRate: 31,
    nightRate: 6.7,
    standingCharge: 53,
    recommendation: true,
  },

  "Intelligent Octopus Go": {
    supplier: "Octopus",
    dayRate: 28,
    nightRate: 7,
    standingCharge: 61,
    recommendation: false,
  },

  "EDF EVolve": {
    supplier: "EDF",
    dayRate: 29,
    nightRate: 6.9,
    standingCharge: 52,
    recommendation: false,
  },

  "Custom": {
    supplier: "Custom",
    dayRate: 31,
    nightRate: 7,
    standingCharge: 0,
    recommendation: false,
  },
} as const;

export type TariffName = keyof typeof tariffs;