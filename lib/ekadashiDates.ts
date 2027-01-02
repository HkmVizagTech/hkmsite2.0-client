import { vaishnavaCalendar, istToday } from "@/lib/vaishnavaCalendarData";

/**
 * Ekadashi dates for the /ekadashi page, read from the temple's Vaishnava calendar
 * (lib/vaishnavaCalendarData.ts). Nothing here needs a yearly edit: the "next Ekadashi" and the
 * year's list follow today's date (IST) for as long as the calendar has entries.
 */

export interface EkadashiDate {
  date: string; // YYYY-MM-DD
  name: string;
  /** Other names the same Ekadashi is searched and known by. */
  alias?: string;
  paksha: string; // "Shukla" | "Krishna"
  fast: string;
  nirjala: boolean;
  /** Break-fast window, e.g. "Mon 4 Jan, 6:28 AM – 10:09 AM". */
  parana: string;
}

const ALIASES: Record<string, string> = {
  "Sayana Ekadashi": "Shayani, Toli Ekadashi",
  "Utthana Ekadashi": "Prabodhini, Dev Uthani",
  "Bhaimi Ekadashi": "Jaya Ekadashi",
  "Pandava Nirjala Ekadashi": "Bhimseni Ekadashi",
  "Parshva Ekadashi": "Parivartini, Vamana",
  "Annada Ekadashi": "Aja Ekadashi",
};

const ALL: EkadashiDate[] = vaishnavaCalendar
  .filter((d) => d.type === "Ekadashi")
  .map((d) => ({
    date: d.date,
    name: d.title,
    alias: ALIASES[d.title],
    paksha: d.description?.startsWith("Shukla") ? "Shukla" : "Krishna",
    fast: d.fast || "Fast from grains and beans",
    nirjala: Boolean(d.completeFast),
    parana: (d.breakFast || "").replace(/^Break fast on /, "").replace(" - ", " – "),
  }));

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const formatEkadashiDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
  utc(iso).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });

export interface EkadashiSchedule {
  today: string;
  year: number;
  /** Today's Ekadashi, or the next one. */
  next: EkadashiDate | null;
  /** Days from today to `next` (0 = today). */
  daysAway: number;
  /** The one after `next`. */
  following: EkadashiDate | null;
  thisYear: EkadashiDate[];
}

export function getEkadashiSchedule(today: string = istToday()): EkadashiSchedule {
  const year = Number(today.slice(0, 4));
  const upcoming = ALL.filter((d) => d.date >= today);
  const next = upcoming[0] ?? null;
  return {
    today,
    year,
    next,
    daysAway: next ? Math.round((utc(next.date).getTime() - utc(today).getTime()) / 86_400_000) : 0,
    following: upcoming[1] ?? null,
    thisYear: ALL.filter((d) => d.date.startsWith(`${year}-`)),
  };
}

/** The Ekadashis people look up by name, with the name they usually type. */
const FAMOUS: { title: string; asked: string; note: string }[] = [
  { title: "Pandava Nirjala Ekadashi", asked: "Nirjala Ekadashi", note: " It is kept as a complete fast, even from water." },
  { title: "Sayana Ekadashi", asked: "Shayani (Toli) Ekadashi", note: "" },
  { title: "Utthana Ekadashi", asked: "Utthana (Dev Uthani) Ekadashi", note: "" },
  { title: "Mokshada Ekadashi", asked: "Mokshada Ekadashi", note: "" },
];

/** Link target of one Ekadashi on the page, e.g. "putrada-ekadashi-2027-01-19". */
export const ekadashiAnchor = (d: EkadashiDate) => `${d.name.toLowerCase().replace(/[^a-z]+/g, "-")}-${d.date}`;

/** Questions people search for, answered from the calendar. Shown on the page and in its FAQ schema. */
export function ekadashiDateFaqs(s: EkadashiSchedule): { q: string; a: string }[] {
  const out: { q: string; a: string }[] = [];
  if (s.next) {
    out.push({
      q: "When is the next Ekadashi?",
      a: `${s.next.name} is on ${formatEkadashiDate(s.next.date)}.${s.next.parana ? ` The fast is broken (parana) on ${s.next.parana}, Visakhapatnam time.` : ""}${s.following ? ` After that comes ${s.following.name} on ${formatEkadashiDate(s.following.date)}.` : ""}`,
    });
  }
  if (s.thisYear.length) {
    out.push({
      q: `How many Ekadashis are there in ${s.year}?`,
      a: `There are ${s.thisYear.length} Ekadashis in ${s.year} by the ISKCON Vaishnava calendar for Visakhapatnam, usually two in each month. The full list with parana times is on this page.`,
    });
  }
  for (const f of FAMOUS) {
    const d = ALL.find((x) => x.name === f.title && x.date >= s.today);
    if (!d || d.date === s.next?.date) continue;
    out.push({
      q: `When is ${f.asked} in ${d.date.slice(0, 4)}?`,
      a: `${d.name} is on ${formatEkadashiDate(d.date)}. The fast is broken (parana) on ${d.parana}, Visakhapatnam time.${f.note}`,
    });
  }
  out.push(
    {
      q: "What can I eat on Ekadashi?",
      a: "Grains and beans are avoided, including rice, wheat and dals. Those who do not fast fully usually take fruits, milk, nuts and vegetables such as potato. Pandava Nirjala Ekadashi is kept as a complete fast, even from water. Please fast only as your health allows.",
    },
    {
      q: "What is Ekadashi parana time?",
      a: "Parana is the breaking of the fast on the morning after Ekadashi. It is done within a set window, so each date on this page shows its own start and end time for Visakhapatnam.",
    },
    {
      q: "Why do Ekadashi dates differ between calendars?",
      a: "The dates here follow the ISKCON Vaishnava calendar and are worked out from sunrise at Visakhapatnam. Other traditions and other cities can keep the fast a day earlier or later.",
    },
  );
  return out;
}
