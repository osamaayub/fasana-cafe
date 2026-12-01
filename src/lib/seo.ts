import "server-only";
import type { Metadata } from "next";
import { getSettings } from "./data";
import { siteUrl } from "./site";

const FALLBACK_NAME = "Fasana Café";

type PageSeo = {
  title: string;
  description: string;
  /** Path of the page, used for the canonical URL and the share card URL. */
  path: string;
  /** Keep the page out of search results (account and sign-in pages). */
  noindex?: boolean;
  /** Share image. Defaults to the hero photo from Admin > Settings. */
  image?: string;
};

/** Café name and share photo from Admin > Settings. Falls back to safe defaults if the database is down, so metadata never breaks a page. */
export async function brand() {
  try {
    const s = await getSettings();
    return { name: s.name, image: s.heroImage };
  } catch (err) {
    console.error("seo: settings unavailable, using defaults", err);
    return { name: FALLBACK_NAME, image: "" };
  }
}

/**
 * Metadata for one page: title, description, canonical URL, Open Graph and Twitter card.
 * Each page sets its own share card, so a shared /menu link shows the menu, not the home page.
 */
export async function pageMetadata({ title, description, path, noindex, image }: PageSeo): Promise<Metadata> {
  const b = await brand();
  const shareTitle = `${title} | ${b.name}`;
  const img = image || b.image;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website", locale: "en_PK", siteName: b.name, url: path, title: shareTitle, description,
      images: img ? [{ url: img, alt: b.name }] : undefined,
    },
    twitter: { card: img ? "summary_large_image" : "summary", title: shareTitle, description, images: img ? [img] : undefined },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();
