export interface ChargingNetworkTier {
  id: string;
  name: string;
  shortName: string;
  ratePence: number;
  typicalSpeedKw: string;
  notes: string;
}

export const UK_RAPID_CHARGER_AVERAGE_PENCE = 82;

export const UK_CHARGING_NETWORKS: ChargingNetworkTier[] = [
  {
    id: "tesla-open",
    name: "Tesla Supercharger (Open-to-All)",
    shortName: "Tesla Open",
    ratePence: 56,
    typicalSpeedKw: "150–250 kW",
    notes: "Non-Tesla PAYG average; cheapest rapid hub option on major corridors.",
  },
  {
    id: "sainsburys",
    name: "Sainsbury's Smart Charge",
    shortName: "Sainsbury's",
    ratePence: 75,
    typicalSpeedKw: "150 kW",
    notes: "Retail park hubs with wide bays; useful for solo & roof-box stops.",
  },
  {
    id: "gridserve",
    name: "Gridserve Electric Highway",
    shortName: "Gridserve",
    ratePence: 79,
    typicalSpeedKw: "150–350 kW",
    notes: "Motorway services backbone; some newer hubs offer drive-through bays.",
  },
  {
    id: "instavolt",
    name: "InstaVolt / Osprey (Premium PAYG)",
    shortName: "InstaVolt / Osprey",
    ratePence: 85,
    typicalSpeedKw: "120–160 kW",
    notes: "High-reliability forecourt & A-road rapid chargers across the UK.",
  },
  {
    id: "custom",
    name: "Custom / UK Network Average",
    shortName: "Custom",
    ratePence: UK_RAPID_CHARGER_AVERAGE_PENCE,
    typicalSpeedKw: "50–350 kW",
    notes: "UK rapid PAYG average (82p) or enter your own discounted p/kWh rate.",
  },
];
