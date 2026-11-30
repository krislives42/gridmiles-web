import { mgVehicles } from "./mg";
import { bydVehicles } from "./byd";
import { bmwVehicles } from "./bmw";
import { hyundaiVehicles } from "./Hyundai";
import { kiaVehicles } from "./kia";
import { mercedesVehicles } from "./mercedes";
import { teslaVehicles } from "./tesla";
import { volvoVehicles } from "./volvo";
import { skodaVehicles } from "./skoda";

import { audiVehicles } from "./audi";
import { polestarVehicles } from "./polestar";
import { renaultVehicles } from "./renault";
import { fordVehicles } from "./ford";
import { peugeotVehicles } from "./peugeot";
import { volkswagenVehicles } from "./vw";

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

  ...audiVehicles,
  ...polestarVehicles,
  ...renaultVehicles,
  ...fordVehicles,
  ...peugeotVehicles,
  ...volkswagenVehicles,
];