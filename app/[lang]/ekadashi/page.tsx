import type { Metadata } from "next";
import EkadashiCampaignClient from "@/components/ekadashi-campaign/EkadashiCampaignClient";
import { DEFAULT_CAMPAIGN as campaign } from "@/lib/ekadashiCampaign";
import { donationMetadata, donationJsonLd, faqJsonLd } from "@/lib/donationSeo";
import { ekadashiDateFaqs, formatEkadashiDate, getEkadashiSchedule } from "@/lib/ekadashiDates";
import { BRAND, SITE_URL, withBrand } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

import { localizedFn } from "@/lib/i18n/seo";
// Rendered per request: the next Ekadashi, the title and the description follow today's date.
export const revalidate = 0;

function seoText() {
  const { year, next } = getEkadashiSchedule();
  // Google result: the words most people type ("Ekadashi 2027 dates"), then what the page is for.
  const title = `Ekadashi ${year} Dates, Parana Time & Seva`;
  // Link preview on WhatsApp / Facebook: the coming Ekadashi, since the page is shared for each one.
  const shareTitle = next ? `Offer Seva on ${next.name}, ${formatEkadashiDate(next.date, { day: "numeric", month: "long", year: "numeric" })}` : "Offer Seva on Ekadashi";
  const upcoming = next ? `Next: ${next.name}, ${formatEkadashiDate(next.date, { day: "numeric", month: "short", year: "numeric" })}. ` : "";
  const description = `${upcoming}All Vaishnava Ekadashi ${year} dates with parana times and fasting rules. Offer Annadaan or Gau Seva online at ${BRAND}.`;
  return { year, title, shareTitle, description };
}

export default function EkadashiPage() {
  const schedule = getEkadashiSchedule();
  const faqs = [...ekadashiDateFaqs(schedule), ...campaign.faqs];
  const { title, description } = seoText();

  const base = donationJsonLd("ekadashi");
  const { next } = schedule;
  // The temple's own Ekadashi programme (lib/templeInfo.ts: every Ekadashi, 6 AM to 8 PM) on the coming date.
  const event = next && {
    "@type": "Event",
    "@id": `${SITE_URL}/ekadashi#event-${next.date}`,
    name: `${next.name} at Hare Krishna Vaikuntham`,
    description: "Extended kirtan, scripture readings and spiritual discussions on the fasting day.",
    startDate: `${next.date}T06:00:00+05:30`,
    endDate: `${next.date}T20:00:00+05:30`,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [campaign.ogImage],
    url: `${SITE_URL}/ekadashi`,
    organizer: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: BRAND, url: SITE_URL },
    location: {
      "@type": "Place",
      name: "Hare Krishna Vaikuntham, Gambheeram",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Door No: 8-22, IIM Rd, near Akshaya Patra Foundation Kitchen, Gambhiram",
        addressLocality: "Visakhapatnam",
        addressRegion: "Andhra Pradesh",
        postalCode: "531163",
        addressCountry: "IN",
      },
    },
  };
  const jsonLd = {
    ...base,
    "@graph": [
      ...base["@graph"].map((node) => (node["@type"] === "WebPage" ? { ...node, name: withBrand(title), description } : node)),
      ...(event ? [event] : []),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={faqJsonLd(faqs)} />
      <EkadashiCampaignClient campaign={campaign} schedule={schedule} faqs={faqs} />
    </>
  );
}

export const generateMetadata = localizedFn((): Metadata => {
  const base = donationMetadata("ekadashi");
  const { year, title, shareTitle, description } = seoText();
  return {
    ...base,
    title,
    description,
    keywords: [`ekadashi ${year}`, `ekadashi ${year} dates`, "next ekadashi", "ekadashi parana time", "vaishnava ekadashi", "ekadashi vrat", "ekadashi fasting rules", `ISKCON ekadashi ${year}`, ...((base.keywords as string[]) ?? [])],
    openGraph: { ...base.openGraph, title: shareTitle, description },
    twitter: { ...base.twitter, title: shareTitle, description },
  };
});
