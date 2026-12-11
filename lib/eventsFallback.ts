/**
 * Fallback content for the /events page.
 *
 * Events on the site are admin-created and served from the API. When the
 * admin hasn't published any (which is the normal state between festival
 * seasons), the page used to render a bare "No events found" — an empty
 * page for one of the most-visited sections of the site.
 *
 * The temple already ships a full Gaudiya Vaishnava calendar for the year
 * (lib/vaishnavaCalendarData.ts), which is exactly the information a
 * visitor asking "what's coming up at the temple?" wants. These helpers
 * project that calendar into the shapes the events page already renders,
 * so the page always has real, accurate content. Admin-created events
 * still win whenever they exist.
 */

import {
  vaishnavaCalendar,
  type VaishnavaDate,
} from "./vaishnavaCalendarData";

export type FallbackEvent = {
  _id: string;
  title: string;
  date: string;
  description?: string;
  image?: string;
  location?: string;
  /** Where the card links to — a real page on this site, never a dead /events/<id>. */
  href: string;
  /** Marks the item as calendar-derived rather than admin-created. */
  isFallback: true;
};

export type FallbackImportantDate = {
  _id: string;
  title: string;
  date: string;
  description?: string;
  type: "Ekadashi" | "Festival" | "Other";
  /** What to print on the tag — "Appearance"/"Disappearance" rather than "Other". */
  label?: string;
  /** Fasting note, when the calendar specifies one. */
  fastNote?: string;
};

/**
 * Festival banners we already ship in /public/assets. Matched on a
 * lowercase substring of the title; first match wins, so keep the more
 * specific keys above the generic ones.
 */
const IMAGE_BY_KEYWORD: Array<[string, string]> = [
  // KC Paintings / KC Images (media library, R2) matched to their festivals
  ["radha ramana", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984847248-tmp-radha-ramana.webp"],
  ["chandana yatra", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984850137-tmp-chandana-yatra.webp"],
  ["damanakaropana", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984852459-tmp-damanakaropana.webp"],
  ["jagannatha mishra", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984854819-tmp-jagannatha-mishra.webp"],
  ["gundica marjana", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984855412-tmp-gundica-marjana.webp"],
  ["hera panchami", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984857680-tmp-hera-panchami.webp"],
  ["odana shashthi", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984858587-tmp-odana-shashthi.webp"],
  ["snana yatra", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984859163-tmp-snana-yatra.webp"],
  ["vishvarupa", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984861697-tmp-vishvarupa.webp"],
  ["hanuman", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984945055-tmp-hanuman-lanka.webp"],
  ["parashurama", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984131505-tmp-parashurama-jayanti.webp"],
  ["kurma", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984132414-tmp-kurma-jayanti.webp"],
  ["buddha", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796984133438-tmp-buddha-purnima.webp"],
  ["makara sankranti", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981733759-tmp-makara-sankranti-river.webp"],
  ["vasanta panchami", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981736655-tmp-vasanta-panchami-spring.webp"],
  ["bhishmashtami", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981738643-tmp-bhishmashtami-chariot.webp"],
  ["bhishma panchaka", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981740720-tmp-bhishma-panchaka-chariot.webp"],
  ["tulasi-shalagrama", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981742773-tmp-tulasi-vivaha.webp"],
  ["arrives in the usa", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981747033-tmp-prabhupada-arrives-usa.webp"],
  ["departure for the usa", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981748762-tmp-prabhupada-usa-departure.webp"],
  ["nandotsav", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980141077-tmp-nandotsava-name-giving.webp"],
  ["gaura purnima", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980142922-tmp-gaura-purnima-mass-kirtan.webp"],
  ["nityananda trayodashi", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980144000-tmp-nityananda-trayodashi-panchatattva.webp"],
  ["panihati", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980144913-tmp-panihati-nityananda-raghunatha.webp"],
  ["narasimha", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980146232-tmp-narasimha-chaturdashi.webp"],
  ["rama navami", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981687631-tmp-rama-navami-darbar.webp"],
  ["ramachandra vijayotsava", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980148020-tmp-ramachandra-vijayotsava.webp"],
  ["varaha", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980148983-tmp-varaha-dvadashi.webp"],
  ["vamana", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980149913-tmp-vamana-dvadashi.webp"],
  ["balarama", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981690356-tmp-balarama-with-plough.webp"],
  ["sharadiya", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980151373-tmp-sharadiya-rasayatra.webp"],
  ["vasanta rasa", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980152882-tmp-krishna-vasanta-rasa.webp"],
  ["rasayatra", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980152099-tmp-krishna-rasayatra.webp"],
  ["madhura utsava", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980154241-tmp-krishna-madhura-utsava.webp"],
  ["phula dola", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980155234-tmp-phula-dola-swing.webp"],
  ["jhulana", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980156159-tmp-jhulana-yatra-swing.webp"],
  ["gopashtami", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981728880-tmp-gopashtami-cowherd.webp"],
  ["radha kunda", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980158171-tmp-radha-kunda-appearance.webp"],
  ["dipavali", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980159048-tmp-dipavali-rama-returns.webp"],
  ["diwali", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980159048-tmp-dipavali-rama-returns.webp"],
  ["shiva ratri", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980159834-tmp-shiva-ratri.webp"],
  ["guru purnima", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980160623-tmp-guru-purnima-prabhupada.webp"],
  ["prabhupada", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980161667-tmp-srila-prabhupada.webp"],
  ["incorporation of iskcon", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981744975-tmp-iskcon-incorporation.webp"],
  ["ganga puja", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980162561-tmp-ganga-puja.webp"],
  ["jahnu", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980163456-tmp-jahnu-saptami.webp"],
  ["rukmini", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980164310-tmp-rukmini-dvadashi.webp"],
  ["lalita", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980165116-tmp-lalita-shashthi.webp"],
  ["ananta chaturdashi", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796981731298-tmp-ananta-chaturdashi-vishnu.webp"],
  ["pushya abhisheka", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796980166593-tmp-krishna-pushya-abhisheka.webp"],
  ["janmashtami", "/assets/home-event-janmashtami.webp"],
  ["radhashtami", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1789042158008-1789042157361-fest-radha-banner.webp"],
  ["gita jayanti", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796985093225-tmp-gita-jayanti.webp"],
  ["govardhan", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1789476038584-1789476037499-govardhan-desk.webp"],
  ["annakut", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1789476038584-1789476037499-govardhan-desk.webp"],
  ["rath yatra", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796985067799-tmp-ratha-yatra.webp"],
  ["ratha yatra", "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1796985067799-tmp-ratha-yatra.webp"],
  ["ekadashi", "/assets/gallery-darshan-1.jpg"],
];

/**
 * Rotated for festivals with no dedicated banner, so a page of cards never
 * repeats the same generic temple photo twice in a row.
 */
export const GENERIC_IMAGES = [
  "/assets/gallery-festival-2.jpg",
  "/assets/home-gallery-radha-krishna.webp",
  "/assets/gallery-darshan-1.jpg",
  "/assets/vizag-temple-1.jpeg",
  "/assets/gallery-festival-1.jpg",
  "/assets/home-gallery-srinivasa-govinda.webp",
  "/assets/gallery-aarti.jpg",
  "/assets/vizag-temple-4.jpeg",
];

/** Festivals that have a dedicated page on this site. */
const HREF_BY_KEYWORD: Array<[string, string]> = [
  ["janmashtami", "/janmashtami"],
  ["nandotsav", "/janmashtami"],
  ["radhashtami", "/radhashtami"],
  ["govardhan", "/govardhan-puja"],
  ["annakut", "/govardhan-puja"],
];

function pick(list: Array<[string, string]>, title: string): string | undefined {
  const t = title.toLowerCase();
  return list.find(([keyword]) => t.includes(keyword))?.[1];
}

export function pickImageByKeyword(title: string): string | undefined {
  return pick(IMAGE_BY_KEYWORD, title);
}

export function pickFestivalHref(title: string): string | undefined {
  return pick(HREF_BY_KEYWORD, title);
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function upcoming(): VaishnavaDate[] {
  const today = startOfToday();
  return vaishnavaCalendar
    .filter((d) => new Date(d.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Calendar "Festival" rows that are vows or markers rather than something to
 * come to the temple for (a Chaturmasya month ending, Katyayani Vrata…).
 * They stay on the Vaishnava calendar, but aren't shown as festival/event cards.
 */
export function isCelebration(d: VaishnavaDate): boolean {
  return (
    d.type === "Festival" &&
    !/month of chaturmasya|katyayani vrata|tulasi jala dana|bhishma panchaka ends|jhulana yatra ends/i.test(d.title)
  );
}

/**
 * Upcoming celebrations for the events grid.
 *
 * Only Festivals are surfaced as "events" — appearance/disappearance days
 * and Ekadashis are observances, and they're already listed in full in the
 * Important Dates section below the grid.
 */
export function getFallbackEvents(limit = 12): FallbackEvent[] {
  const events = upcoming()
    .filter(isCelebration)
    .slice(0, limit + 1)
    .map((d, i) => ({
      _id: `calendar-${d.date}`,
      title: d.title,
      date: d.date,
      description: d.description,
      image:
        pickImageByKeyword(d.title) ||
        GENERIC_IMAGES[i % GENERIC_IMAGES.length],
      location: "Temple Premises",
      href: pickFestivalHref(d.title) || "/vaishnav-calendar",
      isFallback: true as const,
    }));

  // Ensure Radhashtami is always the featured (first) event when present,
  // since it's the next big celebration.
  const radhaIdx = events.findIndex((e) => /radhashtami/i.test(e.title));
  if (radhaIdx > 0) {
    const [radha] = events.splice(radhaIdx, 1);
    events.unshift(radha);
  }

  // Two neighbouring cards showing the same photo reads as a broken page,
  // and related festivals (Govardhan Puja / Bhratri Dvitiya) match the same
  // keyword by design — so nudge any repeat onto the next generic image.
  for (let i = 1; i < events.length; i++) {
    if (events[i].image === events[i - 1].image) {
      const alt = GENERIC_IMAGES.find(
        (img) => img !== events[i - 1].image && img !== events[i + 1]?.image
      );
      if (alt) events[i].image = alt;
    }
  }

  return events;
}

/**
 * Upcoming Ekadashis, festivals and observances for the Important Dates
 * section. Capped to roughly the next quarter so the three-column month
 * layout stays readable.
 */
export function getFallbackImportantDates(monthsAhead = 3): FallbackImportantDate[] {
  const cutoff = startOfToday();
  cutoff.setMonth(cutoff.getMonth() + monthsAhead);

  return upcoming()
    .filter((d) => new Date(d.date) <= cutoff)
    .map((d) => ({
      _id: `calendar-${d.date}-${d.title}`,
      title: d.title,
      date: d.date,
      description: d.description,
      type:
        d.type === "Ekadashi"
          ? ("Ekadashi" as const)
          : d.type === "Festival"
            ? ("Festival" as const)
            : ("Other" as const),
      label: d.type,
      fastNote: d.completeFast
        ? "Complete fast"
        : d.type === "Ekadashi"
          ? undefined
          : d.fast,
    }));
}
