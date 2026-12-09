import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/api/og/",
        disallow: ["/account", "/admin", "/login", "/api/"],
      },
      {
        userAgent: ['Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot'],
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    sitemap: "https://www.gridmiles.co.uk/sitemap.xml",
  };
}
