import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/login", "/insights", "/privacy", "/terms"],
      disallow: ["/api/"],
    },
    sitemap: "https://pesavault.vercel.app/sitemap.xml",
  };
}
