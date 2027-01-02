import type { Metadata } from "next";
import { SITE_URL, ORG_NAME, withBrand } from "@/lib/seo";
import { ANNA_DAAN_CAMPAIGN, GAU_CAMPAIGN, GITA_DAAN_CAMPAIGN } from "@/lib/sevaCampaignConfig";
import { SQFT_CAMPAIGN, BRICK_CAMPAIGN } from "@/lib/campaignConfig";
import { DEFAULT_CAMPAIGN as EKADASHI_DEFAULT } from "@/lib/ekadashiCampaign";

/**
 * Search setup for the donation / seva pages, in one place:
 *  - `title` is the topic only (the root template appends
 *    " | ISKCON Gambheeram Visakhapatnam"), and `description` (≤160 chars)
 *    is written for what people actually search ("annadanam donation Visakhapatnam", "pitru paksha
 *    seva Vizag" …), with the price facts taken from each page's own tiers;
 *  - `sevas` / `intro` feed the server-rendered fallback, so crawlers and
 *    no-JS visitors get a real heading, text and the seva options before the
 *    interactive page hydrates;
 *  - `event` adds schema.org Event markup for dated festivals.
 * Keep amounts in sync with the page tiers when they change.
 */

export interface SeoSeva {
  name: string;
  /** Rupee amounts offered on the page (lowest first is fine). */
  amounts?: number[];
  note?: string;
}

export interface DonationSeoEntry {
  path: string;
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  breadcrumb: string;
  h1: string;
  intro: string[];
  sevas: SeoSeva[];
  event?: { name: string; startDate: string; endDate?: string; description: string };
}

const LOCAL = ["ISKCON Gambheeram Visakhapatnam", "ISKCON Visakhapatnam", "ISKCON Vizag", "Hare Krishna Movement Vizag", "Hare Krishna Vaikuntham"];
const BENEFIT = "All donations are eligible for 80G tax benefit; receipts are sent on WhatsApp.";

const tiers = (t: { amount: number }[]) => t.map((x) => x.amount);

export const DONATION_SEO = {
  "anna-daan-seva": {
    path: "/anna-daan-seva",
    title: "Annadanam Seva Donation",
    description:
      "Sponsor Annadanam at ISKCON Gambheeram Visakhapatnam. Feed devotees and the needy with sanctified prasadam — ₹25 feeds one person. 80G tax benefit.",
    keywords: ["annadanam donation Visakhapatnam", "anna daan seva Vizag", "anna daan online", "donate food online", "sponsor meals for the needy", "food donation Vizag", "annadanam ISKCON Vizag", "donate meals Visakhapatnam", "prasadam distribution", ...LOCAL],
    ogImage: ANNA_DAAN_CAMPAIGN.ogImage,
    breadcrumb: "Anna Daan Seva",
    h1: "Anna Daan Seva — Annadanam in Visakhapatnam",
    intro: [ANNA_DAAN_CAMPAIGN.metaDesc, ...ANNA_DAAN_CAMPAIGN.about.paragraphs.slice(0, 2), BENEFIT],
    sevas: [{ name: "Anna Daan Seva", amounts: tiers(ANNA_DAAN_CAMPAIGN.tiers), note: "₹25 sponsors one plate of prasadam" }],
  },
  "gau-seva": {
    path: "/gau-seva",
    title: "Gau Seva Donation",
    description:
      "Serve the sacred cows at ISKCON Gambheeram Visakhapatnam — fodder, green grass, medicines and shelter. ₹1,500 feeds 10 cows for a day. 80G benefit.",
    keywords: ["gau seva donation Visakhapatnam", "gau seva online", "donate for cow protection", "cow seva Vizag", "goshala donation Vizag", "gau seva ISKCON", "donate for cows Visakhapatnam", ...LOCAL],
    ogImage: GAU_CAMPAIGN.ogImage,
    breadcrumb: "Gau Seva",
    h1: "Gau Seva — Serve the Sacred Cows",
    intro: [GAU_CAMPAIGN.metaDesc, ...GAU_CAMPAIGN.about.paragraphs.slice(0, 2), BENEFIT],
    sevas: [{ name: "Gau Seva", amounts: tiers(GAU_CAMPAIGN.tiers), note: "₹1,500 feeds 10 cows for a day" }],
  },
  "gita-daan": {
    path: "/gita-daan",
    title: "Gita Daan Seva: Donate Bhagavad-gita As It Is",
    description:
      "Sponsor Bhagavad-gita As It Is for students, prisoners and seekers in Visakhapatnam. Gita Daan Seva at ISKCON Gambheeram from ₹300 a copy, online, with 80G tax benefit.",
    keywords: [
      "gita daan",
      "gita daan seva",
      "gita daan online",
      "donate Bhagavad Gita",
      "Bhagavad Gita donation",
      "gift Bhagavad Gita",
      "sponsor Bhagavad Gita copies",
      "Bhagavad Gita distribution",
      "Bhagavad Gita distribution Vizag",
      "gita daan seva Visakhapatnam",
      "Bhagavad-gita As It Is",
      "Bhagavad-gita As It Is donate",
      "gita jayanti donation",
      "gita jayanti gita daan",
      "gita daan seva 2026",
      "gita daan 80G",
      "sponsor gita copies online",
      "free Bhagavad Gita distribution",
      "Bhagavad Gita for students and prisoners",
      ...LOCAL,
    ],
    ogImage: GITA_DAAN_CAMPAIGN.ogImage,
    breadcrumb: "Gita Daan Seva",
    h1: "Gita Daan Seva: Gift the Bhagavad-gita As It Is",
    intro: [GITA_DAAN_CAMPAIGN.metaDesc, ...GITA_DAAN_CAMPAIGN.about.paragraphs.slice(0, 2), BENEFIT],
    sevas: [{ name: "Gita Daan Seva", amounts: tiers(GITA_DAAN_CAMPAIGN.tiers), note: "₹300 sponsors one Bhagavad-gita" }],
  },
  "pitru-paksha": {
    path: "/pitru-paksha",
    title: "Pitru Paksha 2026 Sevas",
    description:
      "Honour your ancestors this Pitru Paksha (26 Sep–10 Oct 2026) with Annadana, Sadhu Bhojan or Gau Seva at ISKCON Gambheeram Visakhapatnam. 80G.",
    keywords: ["pitru paksha 2026", "pitru paksha seva", "pitru paksha donation", "mahalaya amavasya 2026", "shraddh seva Visakhapatnam", "pitru paksha annadanam", "ancestors seva Vizag", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1790235076658-1790235074922-pitru-paksha-desk.webp",
    breadcrumb: "Pitru Paksha",
    h1: "Pitru Paksha 2026 — Sevas to Honour Your Ancestors",
    intro: [
      "Pitru Paksha is the sacred fortnight to honour our forefathers. Offering seva to Lord Krishna in their memory — feeding devotees and the needy, serving the cows and supporting the temple — is the most auspicious way to seek their blessings.",
      "Offer your Pitru Paksha seva online at Hare Krishna Vaikuntham Temple, Gambheeram, Visakhapatnam. Sankalpa is performed in the names you share.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2000, 2500, 4000, 6000, 10000], note: "₹1,100 feeds 44 people" },
      { name: "Sadhu Bhojan Seva", amounts: [1100, 1500, 2500, 3500, 5000, 6000], note: "₹1,100 serves 11 plates to Vaishnavas" },
      { name: "Gau Seva", amounts: [1100, 1500, 2500, 3500, 7000, 9000] },
      { name: "Brick Seva", amounts: [1500, 3000, 4500, 6000, 7500, 15000], note: "₹1,500 per temple brick" },
      { name: "Square Foot Seva", amounts: [2100, 4200, 6300, 10500, 14700, 21000], note: "₹2,100 per square foot" },
    ],
    event: {
      name: "Pitru Paksha 2026 at Hare Krishna Vaikuntham",
      startDate: "2026-09-26",
      endDate: "2026-10-10",
      description: "Pitru Paksha sevas for ancestors — Annadana, Sadhu Bhojan, Gau Seva and temple seva.",
    },
  },
  "govardhan-puja": {
    path: "/govardhan-puja",
    title: "Govardhan Puja 2026 Seva",
    description:
      "Celebrate Govardhan Puja on 10 Nov 2026 at ISKCON Gambheeram Visakhapatnam. Sponsor Annakoot, Govardhan, Gau, Bhog or Vaishnav Bhojan seva online.",
    keywords: ["govardhan puja 2026", "govardhan puja Visakhapatnam", "annakoot seva", "govardhan puja donation", "annakut ISKCON Vizag", "govardhan puja date 2026", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1789476038584-1789476037499-govardhan-desk.webp",
    breadcrumb: "Govardhan Puja",
    h1: "Sri Govardhan Puja 2026 — Annakoot Sevas",
    intro: [
      "On Govardhan Puja Lord Krishna lifted Govardhan Hill to protect the residents of Vraja. Devotees celebrate with a grand Annakoot — a mountain of food offerings to the Lord — and worship of the cows.",
      "Join the celebration at Hare Krishna Vaikuntham Temple, Gambheeram, Visakhapatnam, and offer your seva online.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annakoot Seva", amounts: [5555, 11111, 15555, 25555] },
      { name: "Govardhan Seva", amounts: [2100, 5555, 11111, 21111] },
      { name: "Bhog Seva", amounts: [2100, 5555, 7777, 11111] },
      { name: "Alankar Seva", amounts: [1100, 3100, 5555, 9999] },
      { name: "Gau Seva", amounts: [1100, 2100, 3100, 5555] },
      { name: "Vaishnav Bhojan", amounts: [1500, 3100, 5555, 7777] },
    ],
    event: {
      name: "Sri Govardhan Puja 2026 at Hare Krishna Vaikuntham",
      startDate: "2026-11-10",
      description: "Govardhan Puja and Annakoot celebration with seva opportunities for devotees.",
    },
  },
  radhashtami: {
    path: "/radhashtami",
    title: "Radhashtami Sevas",
    description:
      "Offer Radhashtami seva at ISKCON Gambheeram Visakhapatnam — Abhishekam, Pushpalankara, Naivedya, Annadana and Gau Seva online. 80G benefit.",
    keywords: ["radhashtami", "radhashtami seva", "radhashtami Visakhapatnam", "radha ashtami donation", "radhashtami ISKCON Vizag", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1788946765218-1788946764659-Radhashtamidesk.webp",
    breadcrumb: "Radhashtami",
    h1: "Sri Radhashtami — Sevas for Srimati Radharani",
    intro: [
      "Radhashtami celebrates the appearance of Srimati Radharani, the eternal consort of Lord Krishna and the embodiment of pure devotion.",
      "Offer abhishekam, flower decoration, naivedya, annadana or gau seva at Hare Krishna Vaikuntham Temple, Visakhapatnam.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2100, 5555, 15555] },
      { name: "Abhishekam Seva", amounts: [1100, 2100, 5555, 11111] },
      { name: "Pushpalankara Seva", amounts: [1100, 2100, 5555, 9999] },
      { name: "Naivedya Seva", amounts: [1100, 2100, 5555, 7777] },
      { name: "Gau Seva", amounts: [1100, 2100, 4000, 5555] },
    ],
  },
  ekadashi: {
    path: "/ekadashi",
    title: "Ekadashi Seva & Annadanam",
    description:
      "Offer seva on every Ekadashi at ISKCON Gambheeram Visakhapatnam — sponsor Annadaan, Gau, Brick, Square Foot or Sadhu Bhojan Seva. 80G benefit.",
    keywords: ["ekadashi seva", "ekadashi donation", "ekadashi annadanam", "ekadashi Visakhapatnam", ...LOCAL],
    ogImage: EKADASHI_DEFAULT.ogImage,
    breadcrumb: "Ekadashi Seva",
    h1: "Ekadashi Seva at Hare Krishna Vaikuntham",
    intro: [
      "Ekadashi, the eleventh day of the moon, is especially dear to Lord Krishna. Devotees fast, chant and offer seva for spiritual purification.",
      "Sponsor Annadaan, Gau, Brick, Square Foot or Sadhu Bhojan Seva on Ekadashi at Hare Krishna Vaikuntham, Visakhapatnam.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadanam", amounts: [1000, 1251, 2501, 3751] },
      { name: "Gau Seva", amounts: [1500, 2500, 3500, 9000] },
      { name: "Brick Seva", amounts: [1500, 3000, 4500, 6000, 7500, 15000] },
      { name: "Square Foot Seva", amounts: [2100, 4200, 6300, 10500, 14700, 21000] },
      { name: "Sadhu Bhojan Seva", amounts: [1000, 2000, 2500, 5000, 10000] },
    ],
  },
  "alankara-vastra-seva": {
    path: "/alankara-vastra-seva",
    title: "Vastra & Alankara Seva",
    description:
      "Offer garments, ornaments and decorations for Sri Sri Radha Madan Mohan at ISKCON Gambheeram Visakhapatnam. Sponsor from ₹501. 80G benefit.",
    keywords: ["vastra seva", "alankara seva", "deity dress seva", "vastra daan", "Radha Madan Mohan seva", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1783677419371-1783677418690-DietyPhotos.jpeg",
    breadcrumb: "Vastra & Alankara Seva",
    h1: "Vastra & Alankara Seva — Adorn the Lordships",
    intro: [
      "Sponsor the daily garments, festival dresses and ornaments of Sri Sri Radha Madan Mohan at Hare Krishna Vaikuntham Temple, Visakhapatnam.",
      BENEFIT,
    ],
    sevas: [
      { name: "Daily Vastra", amounts: [501] },
      { name: "Festival Vastra", amounts: [2100] },
      { name: "Alankara Set", amounts: [5100] },
      { name: "Full Month", amounts: [11000] },
    ],
  },
  "sqft-seva-campaign": {
    path: "/sqft-seva-campaign",
    title: "Square Foot Seva",
    description:
      "Sponsor square feet of the Hare Krishna Vaikuntham Temple of ISKCON Gambheeram Visakhapatnam — ₹2,100 per sq ft. 80G tax benefit.",
    keywords: ["square foot seva", "temple construction donation Visakhapatnam", "Hare Krishna Vaikuntham temple", "donate to build temple Vizag", "mandir nirman seva", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1793266487328-1793266486628-MajesticWhiteandGoldHinduTemple.png",
    breadcrumb: "Square Foot Seva",
    h1: "Square Foot Seva — Build the Hare Krishna Vaikuntham Temple",
    intro: [SQFT_CAMPAIGN.metaDesc, BENEFIT],
    sevas: [{ name: "Square Foot Seva", amounts: [2100, 6300, 23100, 226800], note: `₹${SQFT_CAMPAIGN.pricePerUnit.toLocaleString("en-IN")} per square foot` }],
  },
  "brickseva": {
    path: "/brickseva",
    title: "Brick Seva for the Temple",
    description:
      "Sponsor a sacred brick for the temple of ISKCON Gambheeram Visakhapatnam — ₹1,500 per brick. Be part of building the Lord’s home. 80G benefit.",
    keywords: ["brick seva", "sponsor a brick temple", "temple brick donation Vizag", "Hare Krishna Vaikuntham temple construction", "mandir nirman", ...LOCAL],
    ogImage: BRICK_CAMPAIGN.ogImage,
    breadcrumb: "Brick Seva",
    h1: "Brick Seva — Sponsor a Sacred Temple Brick",
    intro: [BRICK_CAMPAIGN.metaDesc, BENEFIT],
    sevas: [{ name: "Brick Seva", amounts: [1500, 3000, 4500, 6000], note: `₹${BRICK_CAMPAIGN.pricePerUnit.toLocaleString("en-IN")} per brick` }],
  },
  subhojanam: {
    path: "/subhojanam",
    title: "Subhojanam Hospital Meals",
    description:
      "ISKCON Gambheeram Visakhapatnam serves fresh meals to patients and attendants at KGH Vizag, GGH Kakinada and Homi Bhabha Hospital daily. ₹25 feeds one.",
    keywords: ["subhojanam", "hospital meals Visakhapatnam", "KGH free food", "feed patients Vizag", "food donation hospital", "Touchstone Charities", ...LOCAL],
    ogImage: "/assets/donations-annadana-real.jpg",
    breadcrumb: "Subhojanam",
    h1: "Subhojanam — Free Meals for Hospital Patients & Attendants",
    intro: [
      "Through Subhojanam, freshly cooked, hygienic meals are carried every day to KGH Visakhapatnam, GGH Kakinada and Homi Bhabha Cancer Hospital & Research Centre, Visakhapatnam.",
      "The service runs 365 days a year. Every ₹25 feeds one person — sponsor meals online.",
    ],
    sevas: [{ name: "Subhojanam meal sponsorship", note: "₹25 feeds one person" }],
  },
  chaturmas: {
    path: "/chaturmas",
    title: "Chaturmas 2026 Dates & Rules",
    description:
      "Chaturmas 2026 runs July 29 – November 24. The four sacred months, month-wise food restrictions and fasting rules — ISKCON Gambheeram Visakhapatnam.",
    keywords: ["chaturmas 2026", "chaturmas dates 2026", "chaturmas food restrictions", "chaturmasya vrat", "chaturmas fasting rules", ...LOCAL],
    ogImage: "/assets/chaturmas-main-visual.jpg",
    breadcrumb: "Chaturmas",
    h1: "Chaturmas 2026 — Dates, Food Restrictions & Fasting Rules",
    intro: [
      "Chaturmas 2026 begins on July 29 and ends on November 24 (Utthana Ekadashi). These four sacred months are observed with vows of austerity, chanting and month-wise food restrictions.",
    ],
    sevas: [],
  },
  vijayadashami: {
    path: "/vijayadashami",
    title: "Vijayadashami Seva Donation",
    description:
      "Offer Annadana, Gau Seva, Yajamana, Pushpalankara, Mantapa, Vastrabharana and Homam seva for Vijayadashami 2026 at ISKCON Gambheeram Visakhapatnam. 80G tax benefit.",
    keywords: ["vijayadashami seva Visakhapatnam", "dussehra donation Vizag", "vijayadashami homam", "dasara seva ISKCON Vizag", "vijayadashami 2026", "ayudha puja Visakhapatnam", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1791881259236-1791881258272-Dussehradesk.webp",
    breadcrumb: "Vijayadashami",
    h1: "Vijayadashami Seva — Dussehra 2026 in Visakhapatnam",
    intro: [
      "Vijayadashami 2026 falls on Tuesday, 20 October — the tenth day of Sharad Navaratri, when the Lord's victory over adharma is celebrated with abhishekam, homam, grand alankara and Annadana at Hare Krishna Vaikuntham, Gambheeram.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "Eligible for 80G" },
      { name: "Gau Seva", amounts: [1500, 2500, 3500, 5500, 9500, 11500], note: "Eligible for 80G" },
      { name: "Yajamana Seva", amounts: [11000, 15000, 25555, 51000, 75000, 108000], note: "Principal sponsor of the festival" },
      { name: "Pushpalankara Seva", amounts: [1100, 2100, 3100, 5100, 9000, 11111] },
      { name: "Mantapa Seva", amounts: [1100, 3100, 5100, 9000, 15111, 21000] },
      { name: "Vastrabharana Seva", amounts: [1100, 3100, 5100, 9999, 15000, 21000] },
      { name: "Vijayadashami Homam", amounts: [2500, 5100, 7777, 11000, 15000, 21000] },
    ],
    event: {
      name: "Vijayadashami 2026",
      startDate: "2026-10-20",
      description:
        "Vijayadashami celebrations at ISKCON Gambheeram, Visakhapatnam — abhishekam, homam, alankara and Annadana.",
    },
  },
  "emergency-relief": {
    path: "/emergency-relief",
    title: "Emergency Food Relief Donation",
    description:
      "Donate food for cyclone and flood relief in Visakhapatnam and coastal Andhra. Hot prasadam from ISKCON Gambheeram's kitchen to affected families. 80G tax benefit.",
    keywords: ["cyclone relief donation Visakhapatnam", "flood relief food donation Vizag", "emergency food donation Andhra Pradesh", "disaster relief ISKCON Vizag", "food packets donation Visakhapatnam", ...LOCAL],
    ogImage: "/assets/donations-annadana-real.jpg",
    breadcrumb: "Emergency Relief",
    h1: "Emergency Relief: Food for Cyclone and Flood Affected Families",
    intro: [
      "Hare Krishna Movement Visakhapatnam cooks fresh prasadam and delivers it to families hit by cyclones, floods and other emergencies.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva: Emergency Food Relief", amounts: [500, 1000, 2500, 5000, 10000, 25000], note: "Rs. 25 feeds one person" },
    ],
  },
  "kartik-maas": {
    path: "/kartik-maas",
    title: "Kartik Maas Seva Donation",
    description:
      "Offer Deep Daan, Annadana, Gau Seva, Pushpalankara, Vaishnav Bhojan, Brick and Square Foot seva for Kartik Maas (Damodar month) 2026 at ISKCON Gambheeram Visakhapatnam. 80G tax benefit.",
    keywords: ["damodar month seva Visakhapatnam", "deep daan Visakhapatnam", "deepa daan Kartik Maas Vizag", "108 deep daan", "vaishnav bhojan seva", "kartika masam seva ISKCON Vizag", "damodar masa 2026", "damodarashtakam Visakhapatnam", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1793859966653-1793859966061-damodaramonthlandscape1920x730.png",
    breadcrumb: "Kartik Maas",
    h1: "Kartik Maas Seva — Damodar Month 2026 in Visakhapatnam",
    intro: [
      "Kartik Maas 2026 runs from 26 October to 24 November — a month of daily lamp offerings, the Damodarashtakam and Annadana at Hare Krishna Vaikuntham, Gambheeram.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "Eligible for 80G" },
      { name: "Gau Seva", amounts: [1500, 2500, 3500, 5500, 9500, 11500], note: "Eligible for 80G" },
      { name: "Pushpalankara Seva", amounts: [1100, 2100, 3100, 5100, 9000, 11111] },
      { name: "Deep Daan for 1 Month", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "A lamp offered daily through Damodar month" },
      { name: "108 Deep Daan", amounts: [1100, 2100, 3100, 5555, 9000, 11000] },
      { name: "Vaishnav Bhojan Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000] },
      { name: "Brick Seva", amounts: [1500, 3000, 4500, 6000, 7500, 15000], note: "A brick of the Vaikuntham temple under construction" },
      { name: "Square Foot Seva", amounts: [2100, 4200, 6300, 10500, 14700, 21000], note: "A square foot of the Vaikuntham temple under construction" },
    ],
    event: {
      name: "Kartik Maas 2026",
      startDate: "2026-10-26",
      endDate: "2026-11-24",
      description:
        "Damodar (Kartik) month at ISKCON Gambheeram, Visakhapatnam — daily lamp offering (Deep Daan), Damodarashtakam, Annadana and Vaishnav Bhojan.",
    },
  },
  "kartik-purnima": {
    path: "/kartik-purnima",
    title: "Kartik Purnima Seva Donation",
    description:
      "Offer Annadana, Gau Seva, Deep Daan, Brick and Square Foot seva on Kartik Purnima, 24 November 2026, the full moon that completes Damodar month, at ISKCON Gambheeram Visakhapatnam. 80G tax benefit.",
    keywords: ["kartik purnima 2026 Visakhapatnam", "kartik purnima seva", "kartika pournami deep daan", "karthika pournami Vizag", "108 deep daan", "rasa yatra seva", "damodar month last day", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1795410914079-1795410911361-KartikPurnimaDesktop1600x900.png",
    breadcrumb: "Kartik Purnima",
    h1: "Kartik Purnima Seva — 24 November 2026 in Visakhapatnam",
    intro: [
      "Kartik Purnima, Tuesday 24 November 2026, is the full moon that completes Damodar month: the last evening of lamps for Sri Yashoda Damodara, Rasa Yatra and the end of Chaturmasya, at Hare Krishna Vaikuntham, Gambheeram.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "Eligible for 80G" },
      { name: "Gau Seva", amounts: [1500, 2500, 3500, 5500, 9500, 11500], note: "Eligible for 80G" },
      { name: "Kartik Purnima Deep Daan", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "A ghee lamp on the full moon of Kartik" },
      { name: "108 Deep Daan", amounts: [1100, 2100, 3100, 5555, 9000, 11000] },
      { name: "Brick Seva", amounts: [1500, 3000, 4500, 6000, 7500, 15000], note: "A brick of the Vaikuntham temple under construction" },
      { name: "Square Foot Seva", amounts: [2100, 4200, 6300, 10500, 14700, 21000], note: "A square foot of the Vaikuntham temple under construction" },
    ],
    event: {
      name: "Kartik Purnima 2026",
      startDate: "2026-11-24",
      endDate: "2026-11-24",
      description:
        "Kartik Purnima at ISKCON Gambheeram, Visakhapatnam — the full moon that completes Damodar month, with Deep Daan, Annadana and Gau Seva.",
    },
  },
  "vaikuntha-ekadashi": {
    path: "/vaikuntha-ekadashi",
    title: "Vaikuntha Ekadashi Seva Donation",
    description:
      "Offer Annadana, Gau, Pushpalankara, Brick and Square Foot seva on Vaikuntha (Moksada) Ekadashi, 20 December 2026, at ISKCON Gambheeram Visakhapatnam. 80G tax benefit.",
    keywords: ["vaikuntha ekadashi 2026 Visakhapatnam", "moksada ekadashi seva", "vaikuntha ekadashi donation", "ekadashi seva ISKCON Vizag", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796208896424-1796208895557-vaikunthaekadashidesktop1920x700.png",
    breadcrumb: "Vaikuntha Ekadashi",
    h1: "Vaikuntha Ekadashi Seva — Moksada Ekadashi 2026 in Visakhapatnam",
    intro: [
      "Vaikuntha (Moksada) Ekadashi falls on 20 December 2026. Offer a seva at Hare Krishna Vaikuntham, Gambheeram, with sankalpa taken in your name.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "Eligible for 80G" },
      { name: "Gau Seva", amounts: [1500, 2500, 3500, 5500, 9500, 11500], note: "Eligible for 80G" },
      { name: "Pushpalankara Seva", amounts: [1100, 2100, 3100, 5100, 9000, 11111] },
      { name: "Brick Seva", amounts: [1500, 3000, 4500, 6000, 7500, 15000] },
      { name: "Square Foot Seva", amounts: [2100, 4200, 6300, 10500, 14700, 21000] },
    ],
    event: {
      name: "Vaikuntha Ekadashi 2026",
      startDate: "2026-12-20",
      description: "Vaikuntha (Moksada) Ekadashi at ISKCON Gambheeram, Visakhapatnam, observed with Gita Jayanti.",
    },
  },
  diwali: {
    path: "/diwali",
    title: "Diwali Seva Donation",
    description:
      "Light a lamp this Diwali with Annadana, Gau, Pushpalankara, Vastrabharana, Brick and Square Foot seva at ISKCON Gambheeram Visakhapatnam. Diwali is on 9 November 2026. 80G tax benefit.",
    keywords: ["diwali seva Visakhapatnam", "deepavali donation ISKCON Vizag", "diwali 2026 temple seva", "dipavali seva", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1793107747613-1793107746912-diwalidonatedesktop1920x700.png",
    breadcrumb: "Diwali",
    h1: "Diwali Seva — Dipavali 2026 in Visakhapatnam",
    intro: [
      "Diwali (Dipavali) falls on 9 November 2026, with the five days of the festival running from Dhanteras on 8 November to Bhratri Dvitiya on 11 November. Offer a seva at Hare Krishna Vaikuntham, Gambheeram.",
      BENEFIT,
    ],
    sevas: [
      { name: "Annadana Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "Eligible for 80G" },
      { name: "Gau Seva", amounts: [1500, 2500, 3500, 5500, 9500, 11500], note: "Eligible for 80G" },
      { name: "Pushpalankara Seva", amounts: [1100, 2100, 3100, 5100, 9000, 11111] },
      { name: "Vastrabharana Seva", amounts: [1100, 3100, 5100, 9999, 15000, 21000] },
      { name: "Brick Seva", amounts: [1500, 3000, 4500, 6000, 7500, 15000] },
      { name: "Square Foot Seva", amounts: [2100, 4200, 6300, 10500, 14700, 21000] },
    ],
    event: {
      name: "Diwali 2026",
      startDate: "2026-11-09",
      description: "Diwali (Dipavali) at ISKCON Gambheeram, Visakhapatnam, with the lighting of lamps and festival sevas.",
    },
  },
  "srila-prabhupada": {
    path: "/srila-prabhupada",
    title: "Srila Prabhupada Disappearance Day Seva",
    description:
      "Offer Abhisheka and Annadana seva on Srila Prabhupada's disappearance day, 13 November 2026, at ISKCON Gambheeram Visakhapatnam. Remember the Founder-Acharya of ISKCON.",
    keywords: ["Srila Prabhupada disappearance day 2026", "Prabhupada tirobhava seva", "Srila Prabhupada abhishekam", "Prabhupada annadana seva Visakhapatnam", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1793324889281-1793324889228-prabhupada-home.avif",
    breadcrumb: "Srila Prabhupada",
    h1: "Srila Prabhupada Disappearance Day Seva",
    intro: [
      "Srila Prabhupada's disappearance day falls on 13 November 2026. Offer Abhisheka or Annadana seva in his honour at Hare Krishna Vaikuntham, Gambheeram.",
      "Annadana Seva is eligible for 80G tax benefit; receipts are sent on WhatsApp.",
    ],
    sevas: [
      { name: "Abhisheka Seva", amounts: [1100, 2100, 3100, 5100, 11000] },
      { name: "Annadana Seva", amounts: [1100, 2100, 3100, 5555, 9000, 11000], note: "Eligible for 80G" },
    ],
    event: {
      name: "Srila Prabhupada Disappearance Day 2026",
      startDate: "2026-11-13",
      description: "Disappearance day of His Divine Grace A.C. Bhaktivedanta Swami Prabhupada, Founder-Acharya of ISKCON, at ISKCON Gambheeram, Visakhapatnam.",
    },
  },
  "special-occasion": {
    path: "/special-occasion",
    title: "Special Occasion Seva",
    description:
      "Celebrate a birthday, anniversary or special day with a seva at ISKCON Gambheeram Visakhapatnam and receive the blessings of Sri Sri Radha Madan Mohan.",
    keywords: ["birthday seva temple", "anniversary seva", "special occasion puja Vizag", "birthday annadanam", ...LOCAL],
    ogImage: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1784005845291-1784005844212-ChatGPTImageJul142026104033AM.png",
    breadcrumb: "Special Occasion Seva",
    h1: "Special Occasion Seva — Celebrate with the Lord's Blessings",
    intro: [
      "Mark a birthday, wedding anniversary or any special day by sponsoring a seva at Hare Krishna Vaikuntham Temple, Visakhapatnam, and receive the blessings of Sri Sri Radha Madan Mohan.",
      BENEFIT,
    ],
    sevas: [],
  },
} satisfies Record<string, DonationSeoEntry>;

export type DonationSeoKey = keyof typeof DONATION_SEO;

const absUrl = (u: string) => (/^https?:\/\//.test(u) ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`);

/** Page metadata for a donation page (topic title + brand template, canonical, OG, Twitter). */
export function donationMetadata(key: DonationSeoKey): Metadata {
  const e: DonationSeoEntry = DONATION_SEO[key];
  const full = withBrand(e.title);
  return {
    title: e.title,
    description: e.description,
    keywords: e.keywords,
    alternates: { canonical: e.path },
    openGraph: {
      title: full,
      description: e.description,
      url: e.path,
      type: "website",
      siteName: ORG_NAME,
      locale: "en_IN",
      images: [{ url: absUrl(e.ogImage), alt: e.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: full,
      description: e.description,
      images: [absUrl(e.ogImage)],
    },
  };
}

/** schema.org graph for a donation page: WebPage + DonateAction + breadcrumbs (+ Event). */
export function donationJsonLd(key: DonationSeoKey) {
  const e: DonationSeoEntry = DONATION_SEO[key];
  const url = `${SITE_URL}${e.path}`;
  const orgRef = { "@id": `${SITE_URL}/#organization` };
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: withBrand(e.title),
      description: e.description,
      inLanguage: "en-IN",
      primaryImageOfPage: { "@type": "ImageObject", url: absUrl(e.ogImage) },
      about: orgRef,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      ...(e.sevas.length
        ? {
            potentialAction: {
              "@type": "DonateAction",
              name: e.h1,
              recipient: orgRef,
              target: { "@type": "EntryPoint", urlTemplate: url },
            },
          }
        : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        ...(e.sevas.length ? [{ "@type": "ListItem", position: 2, name: "Donate", item: `${SITE_URL}/donate` }] : []),
        { "@type": "ListItem", position: e.sevas.length ? 3 : 2, name: e.breadcrumb, item: url },
      ],
    },
  ];
  if (e.event) {
    graph.push({
      "@type": "Event",
      name: e.event.name,
      description: e.event.description,
      startDate: e.event.startDate,
      ...(e.event.endDate ? { endDate: e.event.endDate } : {}),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      image: [absUrl(e.ogImage)],
      url,
      organizer: { ...orgRef, "@type": "Organization", name: ORG_NAME, url: SITE_URL },
      location: {
        "@type": "Place",
        name: "Hare Krishna Vaikuntham Temple, Gambheeram",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Door No: 8-22, IIM Rd, near Akshaya Patra Foundation Kitchen, Gambhiram",
          addressLocality: "Visakhapatnam",
          addressRegion: "Andhra Pradesh",
          postalCode: "531163",
          addressCountry: "IN",
        },
      },
      offers: {
        "@type": "Offer",
        url,
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        validFrom: "2026-09-01",
      },
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** schema.org FAQPage for a campaign page's question list. */
export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
