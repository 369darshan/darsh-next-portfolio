import type { MetadataRoute } from "next";
import { getProjects, getSiteConfig } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const { seo } = getSiteConfig();
  const baseUrl = seo.siteUrl.replace(/\/+$/, "");
  const publishedProjects = getProjects({ includeDrafts: false });
  const now = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...publishedProjects.map((project) => ({
      url: `${baseUrl}/project/${project.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
