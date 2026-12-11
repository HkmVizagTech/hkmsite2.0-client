"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, ArrowRight, Sparkles } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import SectionHeading from "@/components/site/SectionHeading";
import WhatsAppCommunityCTA from "@/components/WhatsAppCommunityCTA";
import {
  fetchFestivalShowcases,
  festivalStatusLabel,
  DEFAULT_FESTIVAL_LOCATION,
  FESTIVAL_PAGE_BANNER,
  type FestivalShowcase,
} from "@/lib/festivalShowcase";
import {
  getFallbackFestivals,
  mergeFestivalCards,
  type FestivalCardItem,
} from "@/lib/festivalFallback";

const FALLBACK_IMAGE = "/assets/gallery-festival-1.jpg";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") || "http://localhost:8080";

const asDate = (s?: string) => {
  if (!s) return null;
  const d = new Date(s.length === 10 ? `${s}T00:00:00` : s);
  return Number.isNaN(d.getTime()) ? null : d;
};

const fmtLong = (s?: string) => {
  const d = asDate(s);
  return d
    ? d.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
};

const imageOf = (f: FestivalShowcase) =>
  f.cardImage || f.heroImage || FALLBACK_IMAGE;

// Where a festival card points. Priority:
//   1. customLink from the admin (root-relative "/govardhan" or a full URL)
//   2. href carried by calendar fallback items (a real festival page)
//   3. the admin showcase's own /festivals/<slug> page
const hrefOf = (f: FestivalCardItem) => f.customLink?.trim() || f.href || `/festivals/${f.slug}`;

// Admin donate CTA is opt-in: shown only when the flagship switch is on AND a
// link exists. Old records without the field stay enabled (backward compatible).
const donateOn = (f: FestivalCardItem) => f.donateEnabled !== false && !!f.ctaHref?.trim();

const isExternalHref = (href: string) => /^https?:\/\//i.test(href);

// Next <Link> for same-site paths (keeps SPA navigation) and a normal anchor
// (new tab) for administrator-supplied absolute URLs.
function CTALink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternalHref(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function StatusChip({ status, featured }: { status?: string; featured?: boolean }) {
  if (status === "upcoming") {
    return (
      <span className="rounded-full bg-vk-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
        Upcoming
      </span>
    );
  }
  if (featured) {
    return (
      <span className="rounded-full bg-vk-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
        Grand Celebration
      </span>
    );
  }
  return (
    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-vk-700 shadow-md">
      {festivalStatusLabel[status || ""] || "Annual"}
    </span>
  );
}

function Countdown({ targetDate }: { targetDate: string }) {
  const [left, setLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = asDate(targetDate)!.getTime() - Date.now();
      if (diff <= 0) return setLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
      setLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        mins: Math.floor((diff / 60000) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      {[
        [left.days, "Days"],
        [left.hours, "Hrs"],
        [left.mins, "Min"],
        [left.secs, "Sec"],
      ].map(([val, label]) => (
        <span
          key={label as string}
          className="min-w-[64px] rounded-2xl bg-vk-800 px-3 py-2.5 text-center shadow-md sm:min-w-[72px]"
        >
          <span className="block text-2xl font-extrabold leading-none text-white tabular-nums sm:text-[26px]">
            {String(val).padStart(2, "0")}
          </span>
          <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
            {label as string}
          </span>
        </span>
      ))}
    </div>
  );
}

export default function FestivalsPage() {
  const [festivals, setFestivals] = useState<FestivalCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState(FESTIVAL_PAGE_BANNER);
  const [hasAdminHighlight, setHasAdminHighlight] = useState(false);
  const spotlightRef = useRef<HTMLElement | null>(null);
  const autoScrolled = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetchFestivalShowcases().then((list) => {
      if (cancelled) return;
      setFestivals(
        mergeFestivalCards(
          list,
          getFallbackFestivals()
        )
      );
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Can only tell an admin-featured festival apart from the calendar fallback
  // auto-spotlight from the raw admin list, before it is merged.
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const isSpotlightEligible = (f: FestivalCardItem) =>
    f.featured &&
    f.status !== "completed" &&
    (!asDate(f.eventDate) || asDate(f.eventDate)! >= todayStart);

  useEffect(() => {
    let cancelled = false;
    fetchFestivalShowcases().then((list) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const adminHighlighted = list.some(
        (f) =>
          f.featured &&
          f.status !== "completed" &&
          (!asDate(f.eventDate) || asDate(f.eventDate)! >= today)
      );
      if (!cancelled) setHasAdminHighlight(adminHighlighted);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // If a festival is genuinely highlighted (admin-featured & still upcoming),
  // glide down to the spotlight once the cards are ready. No highlighted
  // festival → stay at the top and just let the banner speak.
  useEffect(() => {
    if (loading || autoScrolled.current) return;
    autoScrolled.current = true;
    if (!hasAdminHighlight) return;
    const t = setTimeout(() => {
      spotlightRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
    return () => clearTimeout(t);
  }, [loading, hasAdminHighlight]);

  // Hero banners come from site-content (Admin → Content → Festivals) so they
  // can be swapped without a deploy; falls back to the bundled defaults.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_URL}/site-content`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const f = data?.content?.festival;
        if (!f) return;
        setBanners((prev) => ({
          desktop: f.bannerDesktop || prev.desktop,
          mobile: f.bannerMobile || prev.mobile,
        }));
      } catch {
        /* server offline — keep defaults */
      }
    })();
  }, []);

  const elementId = (f: FestivalCardItem) => f._id || f.slug;

  // Featured festivals keep their own admin-set order (featuredOrder asc, then
  // soonest first). A festival whose date has already passed never appears in
  // the spotlight, even if it is still marked as featured.
  const byDate = (a: FestivalCardItem, b: FestivalCardItem) =>
    (asDate(a.eventDate)?.getTime() || 0) - (asDate(b.eventDate)?.getTime() || 0);
  const featuredList = festivals
    .filter(isSpotlightEligible)
    .sort((a, b) => (a.featuredOrder || 0) - (b.featuredOrder || 0) || byDate(a, b));

  // When the admin hasn't featured anything yet, spotlight the next upcoming
  // festival so the hero never renders an empty state.
  const fallbackSpotlight =
    festivals.find(
      (f) =>
        f.status !== "completed" &&
        !!asDate(f.eventDate) &&
        asDate(f.eventDate)! >= todayStart
    ) || festivals[0];
  const spotlights = featuredList.length
    ? featuredList
    : fallbackSpotlight
      ? [fallbackSpotlight]
      : [];

  // Everything except the spotlight cards, split into what's still ahead vs
  // what has already been celebrated. Upcoming festivals lead the page in
  // date order (soonest first); past ones sit beneath, most recent first,
  // as a browsable archive instead of last-year's dates appearing on top.
  const spotlightIds = new Set(spotlights.map(elementId));
  const rest = festivals.filter((f) => !spotlightIds.has(elementId(f)));
  const upcomingGrid = rest
    .filter((f) => asDate(f.eventDate) && asDate(f.eventDate)! >= todayStart)
    .sort(byDate);
  const pastGrid = rest
    .filter((f) => !asDate(f.eventDate) || asDate(f.eventDate)! < todayStart)
    .sort((a, b) => byDate(b, a));

  return (
    <PageLayout>
      <div className="overflow-x-hidden bg-white pt-[var(--header-h)]">
      {/* ── Hero — admin banner (title baked in) in a rounded inset card ── */}
      {/* Tapping it glides down to the festivals below. */}
      <section className="bg-gradient-to-b from-vk-50 to-white pb-4 pt-4 md:pb-6 md:pt-6">
        <div className="vk-container">
          <div
            className="relative w-full cursor-pointer overflow-hidden rounded-3xl bg-vk-100 shadow-[0_24px_60px_-28px_rgba(10,18,51,0.6)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vk-500 focus-visible:ring-offset-2"
            onClick={() =>
              document
                .getElementById("festivals-sections")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                document
                  .getElementById("festivals-sections")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }}
            aria-label="Scroll to festivals below"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banners.mobile}
              alt="Festivals & Celebrations"
              className="block h-auto w-full md:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banners.desktop}
              alt="Festivals & Celebrations"
              className="hidden h-auto w-full md:block"
            />
          </div>
        </div>
      </section>

      <h1 className="sr-only">Festivals at ISKCON Gambheeram Visakhapatnam</h1>

      {/* ── Featured festivals ─────────────────────────────────────── */}
      {!loading && spotlights.length > 0 && (
        <section
          id="festival-spotlight"
          ref={spotlightRef}
          className="vk-section scroll-mt-[var(--header-h)]"
        >
          <div className="vk-container">
            <SectionHeading
              eyebrow="Spotlight"
              title={spotlights.length > 1 ? "Featured Festivals" : "Featured Festival"}
            />

            <div className="space-y-6 md:space-y-8">
              {spotlights.map((featured) => {
                const featuredUpcoming =
                  featured.status === "upcoming" &&
                  !!featured.eventDate &&
                  asDate(featured.eventDate)! > new Date();
                return (
                  <div
                    key={elementId(featured)}
                    className="grid overflow-hidden rounded-[28px] border border-vk-100 bg-white shadow-[0_24px_60px_-30px_rgba(10,18,51,0.45)] md:grid-cols-12"
                  >
                    {/* Picture: full height of the card, no padding. */}
                    <div className="relative aspect-[4/3] md:col-span-5 md:aspect-auto md:min-h-[460px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageOf(featured)}
                        alt={featured.title}
                        className="absolute inset-0 h-full w-full object-cover object-[center_25%]"
                      />
                      <div className="absolute left-4 top-4">
                        <StatusChip status={featured.status} featured />
                      </div>
                    </div>

                    <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 md:col-span-7 md:p-12">
                      <span className="inline-flex w-fit max-w-full items-center gap-2 rounded-full bg-vk-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-vk-700">
                        <Sparkles className="h-3.5 w-3.5" />
                        {featured.subtitle || "Featured Festival"}
                      </span>

                      <h3 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-ink md:text-5xl">
                        {featured.title}
                      </h3>

                      <div className="flex flex-wrap gap-2.5 text-[13.5px] font-medium text-vk-800">
                        {asDate(featured.eventDate) && (
                          <span className="inline-flex items-center gap-2 rounded-full bg-vk-50 px-3.5 py-2">
                            <CalendarDays className="h-4 w-4 shrink-0 text-vk-500" />
                            {fmtLong(featured.eventDate)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-2 rounded-full bg-vk-50 px-3.5 py-2">
                          <MapPin className="h-4 w-4 shrink-0 text-vk-500" />
                          {featured.location || DEFAULT_FESTIVAL_LOCATION}
                        </span>
                      </div>

                      {featured.description && (
                        <p className="line-clamp-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                          {featured.description}
                        </p>
                      )}

                      {featuredUpcoming && (
                        <div className="space-y-2.5">
                          <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-vk-500">
                            Celebrating in
                          </span>
                          <Countdown targetDate={featured.eventDate!} />
                        </div>
                      )}

                      <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <CTALink href={hrefOf(featured)} className="vk-btn-primary min-h-[48px]">
                          Explore Festival
                          <ArrowRight className="h-4 w-4" />
                        </CTALink>
                        {donateOn(featured) && (
                          <a
                            href={featured.ctaHref}
                            target="_blank"
                            rel="noreferrer"
                            className="vk-btn-gold min-h-[48px]"
                          >
                            {featured.ctaLabel || "Donate"}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Festivals grid ────────────────────────────────────────── */}
      <section
        id="festivals-sections"
        className="vk-section vk-band scroll-mt-[var(--header-h)]"
      >
        <div className="vk-container">
          <SectionHeading
            eyebrow="Festival Archive"
            title="All Festivals"
            subtitle="What's coming up next, and every grand celebration we've had so far."
          />

          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((k) => (
                <div key={k} className="vk-card h-[320px] animate-pulse bg-white/70" />
              ))}
              <span className="sr-only">Loading festivals…</span>
            </div>
          )}

          {!loading && festivals.length === 0 && (
            <div className="vk-card mx-auto max-w-md p-8 text-center md:p-10">
              <span className="vk-icon-chip mx-auto mb-4 h-14 w-14 rounded-2xl">
                <Sparkles className="h-7 w-7" />
              </span>
              <h3 className="mb-2 text-lg font-bold text-ink">
                Festivals coming soon
              </h3>
              <p className="text-sm text-muted-foreground">
                Our team is adding the upcoming festival line-up. Please check back shortly.
              </p>
            </div>
          )}

          {!loading && upcomingGrid.length > 0 && (
            <div>
              <h3 className="vk-bar-title mb-5 flex items-center gap-2 text-lg text-ink">
                <Sparkles className="h-4 w-4 text-vk-500" /> Upcoming Festivals
              </h3>
              <div className="grid gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {upcomingGrid.map((f, i) => festivalCard(f, i))}
              </div>
            </div>
          )}

          {!loading && pastGrid.length > 0 && (
            <div className={upcomingGrid.length > 0 ? "mt-12" : ""}>
              <h3 className="vk-bar-title mb-5 flex items-center gap-2 text-lg text-ink/70">
                <CalendarDays className="h-4 w-4 text-vk-500" /> Completed Festivals
              </h3>
              <div className="grid gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {pastGrid.map((f, i) => festivalCard(f, i))}
              </div>
            </div>
          )}
        </div>
      </section>

      <WhatsAppCommunityCTA />
      </div>
    </PageLayout>
  );
}

/* eslint-disable @next/next/no-img-element */
function festivalCard(f: FestivalCardItem, i: number) {
  const d = asDate(f.eventDate);
  return (
    <motion.div
      key={f._id}
      className="h-full"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: Math.min(i, 5) * 0.06, duration: 0.45 }}
    >
      <div className="group relative isolate aspect-[3/4] overflow-hidden rounded-3xl bg-vk-900 shadow-[0_18px_40px_-22px_rgba(10,18,51,0.55)] transition-shadow duration-300 hover:shadow-[0_26px_50px_-20px_rgba(10,18,51,0.7)]">
        {/* Picture fills the whole card — no padding, no frame. */}
        <img
          src={imageOf(f)}
          alt={f.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-[center_22%] transition-transform duration-700 group-hover:scale-[1.05]"
        />
        {/* Soft shade only behind the text so it stays readable. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/60 to-transparent" />

        {/* Whole card is clickable. */}
        <CTALink href={hrefOf(f)} className="absolute inset-0 z-10">
          <span className="sr-only">{f.title}</span>
        </CTALink>

        <div className="absolute left-4 top-4 z-20 pointer-events-none">
          <StatusChip status={f.status} featured={f.featured} />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2 p-5 text-white">
          {d && (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/90">
              <CalendarDays className="h-4 w-4 text-vk-200" />
              {d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          )}
          <h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-white">
            {f.title}
          </h3>
          {f.description && (
            <p className="line-clamp-2 text-[13px] leading-relaxed text-white/80">
              {f.description}
            </p>
          )}
          <div className="mt-1 flex items-center justify-between gap-3">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-white/75">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{f.location || DEFAULT_FESTIVAL_LOCATION}</span>
            </span>
            <div className="pointer-events-auto flex shrink-0 items-center gap-2">
              {donateOn(f) && (
                <a
                  href={f.ctaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="vk-btn-gold relative z-30 min-h-[36px] !px-3 !py-1.5 text-xs"
                >
                  {f.ctaLabel || "Donate"}
                </a>
              )}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-colors group-hover:bg-white group-hover:text-vk-800">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
