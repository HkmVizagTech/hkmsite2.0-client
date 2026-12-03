import type { ReactNode } from "react";
import type { Metadata } from "next";
import { pageSeo, siteKeywords, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

import { localized } from "@/lib/i18n/seo";

// The year the site was built in and the next (the calendar runs ahead).
const Y = new Date().getFullYear();
const baseMetadata: Metadata = pageSeo({
  title: `Vaishnava Calendar ${Y}–${Y + 1} · Ekadashi Dates`,
  description: `Ekadashi dates with break-fast times, festivals and appearance days for ${Y} and ${Y + 1} by the ISKCON calendar, worked out for Visakhapatnam by ISKCON Gambheeram Visakhapatnam.`,
  path: "/vaishnav-calendar",
  keywords: [
    `Vaishnava calendar ${Y}`, `Vaishnava calendar ${Y + 1}`, `Ekadashi dates ${Y}`, `Ekadashi dates ${Y + 1}`,
    `ISKCON calendar ${Y + 1}`, "Ekadashi Visakhapatnam", "Ekadashi paran time Visakhapatnam", ...siteKeywords,
  ],
});

export default function VaishnavCalendarLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Vaishnava Calendar", path: "/vaishnav-calendar" }])} />
      {children}
    </>
  );
}

export const generateMetadata = localized(baseMetadata);
