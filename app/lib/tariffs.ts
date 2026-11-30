export const tariffs = {
  "E.ON Next Drive": {
    supplier: "E.ON",
    dayRate: 31,
    nightRate: 6.7,
    standingCharge: 53,
    offPeakWindow: "00:00 - 06:00",
    smartTariff: true,
    recommendation: true,
  },

  "Intelligent Octopus Go": {
    supplier: "Octopus",
    dayRate: 28,
    nightRate: 7.0,
    standingCharge: 61,
    offPeakWindow: "23:30 - 05:30",
    smartTariff: true,
    recommendation: true,
  },

  "Octopus Go": {
    supplier: "Octopus",
    dayRate: 29,
    nightRate: 9.5,
    standingCharge: 61,
    offPeakWindow: "00:30 - 05:30",
    smartTariff: false,
    recommendation: false,
  },

  "EDF EVolve": {
    supplier: "EDF",
    dayRate: 29,
    nightRate: 6.9,
    standingCharge: 52,
    offPeakWindow: "23:00 - 06:00",
    smartTariff: false,
    recommendation: true,
  },

  "OVO Charge Anytime": {
    supplier: "OVO",
    dayRate: 27,
    nightRate: 7.0,
    standingCharge: 54,
    offPeakWindow: "Smart Charging",
    smartTariff: true,
    recommendation: false,
  },

  "British Gas EV Power": {
    supplier: "British Gas",
    dayRate: 29,
    nightRate: 9.5,
    standingCharge: 56,
    offPeakWindow: "00:00 - 05:00",
    smartTariff: false,
    recommendation: false,
  },

  "ScottishPower EV Saver": {
    supplier: "ScottishPower",
    dayRate: 30,
    nightRate: 8.5,
    standingCharge: 55,
    offPeakWindow: "02:00 - 05:00",
    smartTariff: false,
    recommendation: false,
  },

  "So EV": {
    supplier: "So Energy",
    dayRate: 28,
    nightRate: 7.1,
    standingCharge: 55,
    offPeakWindow: "00:00 - 05:00",
    smartTariff: false,
    recommendation: false,
  },

  "Sainsbury's EV Tariff": {
    supplier: "Sainsbury's Energy",
    dayRate: 29,
    nightRate: 8.5,
    standingCharge: 55,
    offPeakWindow: "00:00 - 06:00",
    smartTariff: false,
    recommendation: false,
  },

  "Custom": {
    supplier: "Custom",
    dayRate: 31,
    nightRate: 7,
    standingCharge: 0,
    offPeakWindow: "Custom",
    smartTariff: false,
    recommendation: false,
  },
} as const;

export type TariffName = keyof typeof tariffs;
