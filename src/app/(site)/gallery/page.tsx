import type { Metadata } from "next";
import { pageMetadata } from "@lib/seo";
import { siteUrl } from "@lib/site";
import { JsonLd, breadcrumbs } from "@ui/json-ld";
import { getSettings } from "@lib/data";
import { PageHeader } from "@ui/page-header";
import { PhotoGrid } from "@ui/photo-grid";

export const revalidate = 3600;
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Gallery", description: "Photos from inside Fasana Café in Bahria Town, Lahore: the room, the food and the books.", path: "/gallery" });
}

export default async function GalleryPage() {
  const s = await getSettings();
  const images = [s.heroImage, s.storyImage, s.reserveImage, ...s.galleryImages.split("\n").filter(Boolean)].filter(Boolean);
  const unique = [...new Set(images)];
  return (
    <>
      <JsonLd data={breadcrumbs(siteUrl, [["Gallery", "/gallery"]])} />
      <PageHeader eyebrow="A look inside" title="The room, the food, the books" intro="A few frames from Fasana — come see it in person.">
        <p className="mt-6 text-sm text-muted">{unique.length} photos · swap in your own from Admin → Settings</p>
      </PageHeader>
      <div className="container-x pb-24">
        <PhotoGrid images={unique} />
      </div>
    </>
  );
}
