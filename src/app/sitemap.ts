import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://pesavault.vercel.app";
  const lastModified = new Date("2026-12-28T00:00:00.000Z");

  return [
    { url: `${baseUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/login`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/insights`, lastModified, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified, changeFrequency: "monthly", priority: 0.5 },
  ];
}
