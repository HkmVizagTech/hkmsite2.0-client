import type { Metadata } from "next";
import EkadashiCampaignClient from "@/components/ekadashi-campaign/EkadashiCampaignClient";
import { DEFAULT_CAMPAIGN as campaign } from "@/lib/ekadashiCampaign";
import { donationMetadata, donationJsonLd, faqJsonLd } from "@/lib/donationSeo";
import { ekadashiDateFaqs, formatEkadashiDate, getEkadashiSchedule } from "@/lib/ekadashiDates";
import { BRAND, withBrand } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

import { localizedFn } from "@/lib/i18n/seo";
// Rendered per request: the next Ekadashi, the title and the description follow today's date.
export const revalidate = 0;

function seoText() {
  const { year, next } = getEkadashiSchedule();
  // Google result: what the page is for (seva), then the dates people search for.
  const title = `Ekadashi Seva Donation & ${year} Dates`;
  // Link preview on WhatsApp / Facebook: the coming Ekadashi, since the page is shared for each one.
  const shareTitle = next ? `Offer Seva on ${next.name}, ${formatEkadashiDate(next.date, { day: "numeric", month: "long", year: "numeric" })}` : "Offer Seva on Ekadashi";
  const upcoming = next ? ` on ${next.name}, ${formatEkadashiDate(next.date, { day: "numeric", month: "short", year: "numeric" })}` : " on Ekadashi";
  const description = `Offer Annadaan, Gau, Brick, Square Foot or Sadhu Bhojan Seva${upcoming}. 80G receipt. Ekadashi ${year} dates and parana times, ${BRAND}.`;
  return { year, title, shareTitle, description };
}

export default function EkadashiPage() {
  const schedule = getEkadashiSchedule();
  const faqs = [...ekadashiDateFaqs(schedule), ...campaign.faqs];
  const { title, description } = seoText();

  const base = donationJsonLd("ekadashi");
  const jsonLd = {
    ...base,
    "@graph": base["@graph"].map((node) => (node["@type"] === "WebPage" ? { ...node, name: withBrand(title), description } : node)),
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
    keywords: [`ekadashi ${year}`, `ekadashi ${year} dates`, "next ekadashi", "ekadashi parana time", "ekadashi fasting rules", `ISKCON ekadashi ${year}`, ...((base.keywords as string[]) ?? [])],
    openGraph: { ...base.openGraph, title: shareTitle, description },
    twitter: { ...base.twitter, title: shareTitle, description },
  };
});
