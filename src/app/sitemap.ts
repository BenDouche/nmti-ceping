import type { MetadataRoute } from "next";
import { DIMENSIONS } from "@/data/dimensions";
import { TAGS } from "@/data/tags";
import { NMTI_TYPES } from "@/data/types";
import { SITE_URL } from "@/lib/constants";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/quiz`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/types`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.5 },
  ];

  const typeRoutes: MetadataRoute.Sitemap = NMTI_TYPES.map((t) => ({
    url: `${SITE_URL}/types/${t.code}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const dimensionRoutes: MetadataRoute.Sitemap = DIMENSIONS.map((d) => ({
    url: `${SITE_URL}/dimensions/${d.id}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const tagRoutes: MetadataRoute.Sitemap = TAGS.map((t) => ({
    url: `${SITE_URL}/tags/${t.id}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...typeRoutes, ...dimensionRoutes, ...tagRoutes];
}