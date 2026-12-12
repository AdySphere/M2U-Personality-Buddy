import type { MetadataRoute } from "next";
import { LEGAL_DOCS } from "@/content/legal";
import { getPublishedPerspectives } from "@/lib/repos/content";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = ["", "/story", "/explore", "/membership", "/perspectives", "/contact", "/sign-up"].map((p) => ({
    url: `${siteUrl}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const legal = LEGAL_DOCS.map((d) => ({ url: `${siteUrl}/legal/${d.slug}`, lastModified: now, priority: 0.3 }));
  let perspectives: MetadataRoute.Sitemap = [];
  try {
    perspectives = (await getPublishedPerspectives()).map((p) => ({
      url: `${siteUrl}/perspectives/${p.slug}`,
      lastModified: new Date(p.updated_at),
      priority: 0.5,
    }));
  } catch {
    // Content store unavailable: still serve the static pages.
  }
  return [...pages, ...legal, ...perspectives];
}
