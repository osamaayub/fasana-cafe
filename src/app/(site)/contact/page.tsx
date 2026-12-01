import type { Metadata } from "next";
import { pageMetadata } from "@lib/seo";
import { siteUrl } from "@lib/site";
import { JsonLd, breadcrumbs } from "@ui/json-ld";
import { getSettings } from "@lib/data";
import { ContactForm } from "@ui/contact-form";
import { MapEmbed } from "@ui/map-embed";
import { mapsLink } from "@lib/maps";
import { PageHeader } from "@ui/page-header";
import { Chat, Phone, Pin } from "@ui/icons";

export const revalidate = 3600;
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Contact", description: "Call, WhatsApp or message Fasana Café in Bahria Town, Lahore. Address, map and directions.", path: "/contact" });
}

export default async function ContactPage() {
  const s = await getSettings();
  const tel = s.phone.replace(/\s/g, "");
  const ways = [
    { href: `tel:${tel}`, icon: Phone, title: "Call us", body: s.phone, ext: false },
    { href: `https://wa.me/${s.whatsapp}`, icon: Chat, title: "WhatsApp", body: "Usually the quickest reply", ext: true },
    { href: mapsLink(s), icon: Pin, title: "Visit", body: "Sector C, Bahria Town", ext: true },
  ];
  return (
    <>
      <JsonLd data={breadcrumbs(siteUrl, [["Contact", "/contact"]])} />
      <PageHeader eyebrow="Get in touch" title="Say hello" intro="Questions, private events, feedback or a book you're looking for. Pick whatever's easiest.">
        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {ways.map((w) => (
            <a key={w.title} href={w.href} {...(w.ext ? { target: "_blank", rel: "noopener" } : {})}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-sheet p-5 transition-all hover:-translate-y-0.5 hover:border-lamp hover:shadow-[0_16px_30px_-20px_rgba(22,33,59,.4)]">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-glow text-ember"><w.icon className="h-5 w-5" /></span>
              <span><span className="block font-semibold">{w.title}</span><span className="text-sm text-muted">{w.body}</span></span>
            </a>
          ))}
        </div>
      </PageHeader>

      <div className="container-x grid gap-10 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-20">
        <div>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Message us</p>
              <h2 className="mt-2 text-4xl">Send a message</h2>
            </div>
            <p className="hidden text-sm text-muted sm:block">Takes about a minute</p>
          </div>
          <div className="card p-6 sm:p-10">
            <ContactForm />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <MapEmbed query={s.mapEmbedQuery || `${s.latitude},${s.longitude}`} title={`Map showing ${s.name}`} />
          <p className="text-sm text-muted">{s.address}</p>
        </div>
      </div>
    </>
  );
}
