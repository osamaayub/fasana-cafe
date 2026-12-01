import type { Category, MenuItem, OpeningHour, Settings } from "@lib/types";
import { mapsLink } from "@lib/maps";

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Structured data for search engines. "<" is escaped so the JSON can't close the script tag. */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Same id on every page, so Google links the menu, FAQ and breadcrumbs to one café. */
export const cafeId = (url: string) => `${url}/#cafe`;

export function RestaurantJsonLd({ s, hours, url }: { s: Settings; hours: OpeningHour[]; url: string }) {
  const images = [s.heroImage, s.storyImage, ...s.galleryImages.split("\n")].map((i) => i.trim()).filter(Boolean).slice(0, 6);
  const data = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    "@id": cafeId(url),
    name: s.name,
    alternateName: "فسانہ",
    description: s.heroSubtitle,
    url,
    telephone: s.phone,
    ...(s.email ? { email: s.email } : {}),
    ...(images.length ? { image: images.map((i) => new URL(i, url).toString()) } : {}),
    address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" },
    geo: { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude },
    hasMap: mapsLink(s),
    servesCuisine: ["Continental", "Cafe"],
    currenciesAccepted: "PKR",
    acceptsReservations: `${url}/reserve`,
    menu: `${url}/menu`,
    openingHoursSpecification: hours
      .filter((h) => !h.closed)
      .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[h.dayOfWeek], opens: h.opensAt, closes: h.closesAt === "00:00" ? "23:59" : h.closesAt })),
    sameAs: [s.instagram, s.facebook, s.foodpandaUrl].filter(Boolean),
    potentialAction: { "@type": "ReserveAction", target: `${url}/reserve`, result: { "@type": "FoodEstablishmentReservation", name: "Table booking" } },
  };
  const website = { "@context": "https://schema.org", "@type": "WebSite", "@id": `${url}/#website`, name: s.name, url, inLanguage: "en-PK", publisher: { "@id": cafeId(url) } };
  return <JsonLd data={[data, website]} />;
}

/** The menu as schema.org Menu, so search engines can show dishes and prices. */
export function MenuJsonLd({ categories, url, name }: { categories: (Category & { items: MenuItem[] })[]; url: string; name: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `${name} menu`,
    url: `${url}/menu`,
    inLanguage: "en",
    hasMenuSection: categories
      .filter((c) => c.items.length)
      .map((c) => ({
        "@type": "MenuSection",
        name: c.name,
        hasMenuItem: c.items.map((i) => ({
          "@type": "MenuItem",
          name: i.name,
          ...(i.description ? { description: i.description } : {}),
          ...(i.imageUrl ? { image: new URL(i.imageUrl, url).toString() } : {}),
          ...(i.price != null ? { offers: { "@type": "Offer", price: i.price, priceCurrency: "PKR" } } : {}),
        })),
      })),
  };
  return <JsonLd data={[data, breadcrumbs(url, [["Menu", "/menu"]])]} />;
}

export function FaqJsonLd({ faqs, url }: { faqs: [string, string][]; url: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return <JsonLd data={[data, breadcrumbs(url, [["FAQ", "/faq"]])]} />;
}

/** BreadcrumbList from [name, path] pairs, starting after Home. */
export function breadcrumbs(url: string, items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...items].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: path === "/" ? url : `${url}${path}`,
    })),
  };
}
