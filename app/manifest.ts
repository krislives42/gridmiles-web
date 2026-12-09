import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GridMiles — UK EV Route & Cost Planner",
    short_name: "GridMiles",
    description:
      "Plan UK EV journeys, model caravan towing range, find rapid chargers, and calculate real UK smart tariff costs.",
    start_url: "/?source=pwa",
    display: "standalone",
    background_color: "#020617", // slate-950
    theme_color: "#06b6d4", // cyan-500
    orientation: "portrait",
    categories: ["navigation", "auto", "finance"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
