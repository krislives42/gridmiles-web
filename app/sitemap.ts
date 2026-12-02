import type { MetadataRoute } from "next";
import { vehicles } from "@/app/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://gridmiles.co.uk";

  const staticRoutes = [
    {
      url: baseUrl,
      changeFrequency: "weekly" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/vehicle-hub`,
      changeFrequency: "weekly" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/calculator`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/recommend`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/whats-new`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/cookies`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/disclaimer`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
  ];
const manufacturerRoutes = [
  ...new Set(
    vehicles.map((v) => v.make.toLowerCase())
  ),
].map((make) => ({
  url: `${baseUrl}/manufacturers/${make}`,
  lastModified: new Date(),
  changeFrequency: "weekly" as const,
  priority: 0.85,
}));
  const vehicleRoutes = vehicles.map((vehicle) => ({
    url: `${baseUrl}/vehicles/${vehicle.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
  ...staticRoutes.map((route) => ({
    ...route,
    lastModified: new Date(),
  })),
  ...manufacturerRoutes,
  ...vehicleRoutes,
];
}