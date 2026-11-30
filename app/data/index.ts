import { mgVehicles } from "./mg";
import { bydVehicles } from "./byd";
import { bmwVehicles } from "./bmw";
import { hyundaiVehicles } from "./Hyundai";
import { kiaVehicles } from "./kia";
import { mercedesVehicles } from "./mercedes";
import { teslaVehicles } from "./tesla";
import { volvoVehicles } from "./volvo";
import { skodaVehicles } from "./skoda";

export const vehicles = [
  ...mgVehicles,
  ...bydVehicles,
  ...bmwVehicles,
  ...hyundaiVehicles,
  ...kiaVehicles,
  ...mercedesVehicles,
  ...teslaVehicles,
  ...volvoVehicles,
  ...skodaVehicles,
];