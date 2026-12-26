import type { MetadataRoute } from "next";
import { getAllProjectSlugs } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://dev-manohar.is-a.dev";
  const staticRoutes = ["", "/work", "/lab", "/about", "/contact"].map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date("2026-12-23"),
    changeFrequency: "monthly" as const,
    priority: r === "" ? 1 : 0.8,
  }));

  const projectRoutes = getAllProjectSlugs().map((slug) => ({
    url: `${base}/work/${slug}`,
    lastModified: new Date("2026-12-23"),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
