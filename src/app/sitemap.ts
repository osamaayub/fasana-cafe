import type { MetadataRoute } from "next";
import { getSettings } from "@lib/data";
import { siteUrl } from "@lib/site";

export const revalidate = 3600;

const pages: [path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly"][] = [
  ["", 1, "weekly"],
  ["/menu", 0.9, "weekly"],
  ["/reserve", 0.9, "monthly"],
  ["/gallery", 0.6, "monthly"],
  ["/about", 0.7, "monthly"],
  ["/faq", 0.5, "monthly"],
  ["/contact", 0.7, "monthly"],
  ["/privacy", 0.2, "yearly"],
];

/** Public pages only. Account, sign-in and admin pages are left out and marked noindex. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Photos and the last content edit come from Admin > Settings. If the database is down, the sitemap still works without them.
  const s = await getSettings().catch(() => null);
  const abs = (u: string) => new URL(u, siteUrl).toString();
  const photos = s ? [...new Set([s.heroImage, s.storyImage, s.reserveImage, ...s.galleryImages.split("\n")].map((i) => i.trim()).filter(Boolean))].map(abs) : [];
  return pages.map(([p, priority, changeFrequency]) => ({
    url: `${siteUrl}${p}`,
    ...(s ? { lastModified: s.updatedAt } : {}),
    changeFrequency,
    priority,
    ...(p === "/gallery" && photos.length ? { images: photos } : {}),
  }));
}
