import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

import { createClient } from "@supabase/supabase-js";

import { vehicles } from "@/app/data";
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log(process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log(
  Object.keys(process.env).filter((k) =>
    k.includes("SUPABASE")
  )
);
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function importVehicles() {
  console.log(`Importing ${vehicles.length} vehicles...`);

  const payload = vehicles.map((vehicle) => ({
    slug: vehicle.slug,

    make: vehicle.make,
    model: vehicle.model,
    variant: vehicle.variant,

    body_type: vehicle.bodyType,

    year: vehicle.year,

    price: vehicle.price,
    estimated_used_price: vehicle.estimatedUsedPrice,

    battery_size: vehicle.batterySize,

    range_wltp: vehicle.rangeWltp,
    range_real: vehicle.rangeReal,

    efficiency: vehicle.efficiency,

    ac_charge: vehicle.acCharge,
    dc_charge: vehicle.dcCharge,

    power_bhp: vehicle.powerBhp,
    torque_nm: vehicle.torqueNm,

    drive_type: vehicle.driveType,

    tow_limit: vehicle.towLimit,

    boot_space: vehicle.bootSpace,

    seats: vehicle.seats,

    acceleration_062: vehicle.acceleration062,

    vehicle_length: vehicle.vehicleLength,
    vehicle_width: vehicle.vehicleWidth,
    vehicle_height: vehicle.vehicleHeight,
  }));

  const { data, error } = await supabase
    .from("vehicles")
    .upsert(payload, {
      onConflict: "slug",
    });

  if (error) {
    console.error(error);
    process.exit(1);
  }

  console.log(
    `Successfully imported ${payload.length} vehicles`
  );
}

importVehicles();