"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Award, BadgeCheck, Briefcase, CalendarDays, GraduationCap, Landmark, MapPin, Quote, Sparkles, type LucideIcon } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { useT } from "@/components/i18n/LocaleProvider";
import { councilMember } from "@/lib/governance";
import { LEADERSHIP_INTRO, TEAM_GROUPS, TRUSTEES, type Leader, type TeamMember } from "@/lib/leadership";

/*
 * Leadership: night-indigo hero, then an editorial ivory spread (one trustee per row, portrait and words alternating
 * sides), then the authorities on ink. Same palette family as Governance, a different composition.
 */
const IVORY = "#FBF7EE";
const INK = "#0F1E4A";
const ease = [0.22, 0.8, 0.3, 1] as const;

function Eyebrow({ children, center = false, light = false }: { children: React.ReactNode; center?: boolean; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] ${light ? "text-[#E9C46A]" : "text-[#A87A1E]"} ${center ? "justify-center" : ""}`}>
      <span aria-hidden className={`h-px w-8 ${light ? "bg-[#E9C46A]" : "bg-[#C9962B]"}`} />
      {children}
      {center && <span aria-hidden className={`h-px w-8 ${light ? "bg-[#E9C46A]" : "bg-[#C9962B]"}`} />}
    </p>
  );
}

/** A portrait, framed by face: object-position plus an optional zoom around the same point. */
function Face({ src, alt, pos = "50% 20%", zoom = 1, sizes, priority = false }: { src: string; alt: string; pos?: string; zoom?: number; sizes: string; priority?: boolean }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      quality={90}
      priority={priority}
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: pos, transform: zoom !== 1 ? `scale(${zoom})` : undefined, transformOrigin: pos }}
    />
  );
}

function Initials({ name }: { name: string }) {
  const letters = name.replace(/^(His Holiness|Sri)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("");
  return <span className="font-heading text-2xl font-bold text-[#E9C46A]">{letters}</span>;
}

/* header lineup: Madhu Pandit Dasa and Chanchalapathi Dasa take the centre, the other two flank them */
const HEADER_ORDER = ["sri-suvyakta-narasimha-dasa", "sri-madhu-pandit-dasa", "sri-chanchalapathi-dasa", "sri-satya-gaura-chandra-swami"]
  .map((slug) => TRUSTEES.find((x) => x.slug === slug))
  .filter((x): x is Leader => !!x);

/*
 * The banner is one stage: every cutout is placed by its head (same head size for all, a larger one for the chairman) and
 * simply overlaps its neighbours, with the stage cut off at the bottom. No per-photo boxes, so nothing looks pasted on.
 * Numbers are percent of the stage (aspect 2.4:1), measured per photo: x = head centre, plus the image placement.
 */
const STAGE: Record<string, { x: number; z: number; left: number; top: number; w: number; h: number; iw: number; ih: number; src?: string }> = {
  "sri-suvyakta-narasimha-dasa": { x: 20, z: 10, left: -3.9, top: 27.3, w: 48.7, h: 136, iw: 639, ih: 744 },
  "sri-madhu-pandit-dasa": { x: 42, z: 30, left: 13.1, top: 16, w: 55.6, h: 124.3, iw: 1478, ih: 1377 },
  "sri-chanchalapathi-dasa": { x: 65, z: 20, left: 44.8, top: 30, w: 38, h: 91.9, iw: 1375, ih: 1384 },
  // the original governance cutout (head and shoulders); the full-figure photo is for his profile below
  "sri-satya-gaura-chandra-swami": { x: 84, z: 15, left: 62.4, top: 30, w: 43.3, h: 109.7, iw: 1324, ih: 1400, src: councilMember("sri-satya-gaura-chandra-swami")?.cutout },
};

function Hero() {
  const t = useT();
  const reduce = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden bg-[#08123A] pt-[calc(var(--header-h)+2rem)] text-white">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(55%_40%_at_50%_0%,rgba(233,196,106,.26),transparent_70%),radial-gradient(40%_45%_at_5%_60%,rgba(49,87,192,.42),transparent_70%),radial-gradient(40%_45%_at_96%_55%,rgba(49,87,192,.36),transparent_70%),linear-gradient(180deg,#0A1640_0%,#08123A_70%,#0C1B52_100%)]" />
      <svg aria-hidden viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full opacity-[.3]">
        {[160, 250, 340, 430, 520].map((r, k) => (
          <circle key={r} cx="600" cy="560" r={r} fill="none" stroke="#E9C46A" strokeOpacity={0.55 - k * 0.09} strokeWidth=".8" strokeDasharray={k % 2 ? "2 7" : undefined} />
        ))}
      </svg>
      <div className="mx-auto max-w-6xl px-5">
        <motion.nav aria-label="Breadcrumb" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="mb-7 text-center text-[12px] tracking-wide text-white/60">
          <Link href="/" className="hover:text-white">{t("Home")}</Link>
          <span className="mx-2 text-[#E9C46A]/70">/</span>
          <span className="text-white/90">{t("Leadership")}</span>
        </motion.nav>

        <motion.div initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="text-center">
          <Eyebrow center light>{t("Hare Krishna Movement")}</Eyebrow>
          <h1 className="mt-4 font-heading text-[3rem] font-bold leading-[1.02] tracking-tight md:text-7xl lg:text-[5.5rem]">
            {t("Our")} <span className="font-serif-display font-normal italic text-[#E9C46A]">{t("Leadership")}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[14.5px] leading-7 text-white/70 md:text-[16px] md:leading-8">{t(LEADERSHIP_INTRO)}</p>
        </motion.div>

        {/* the four trustees on one stage; each name sits under its own head */}
        <div className="relative mx-auto mt-6 max-w-6xl md:mt-10">
          <div className="relative hidden aspect-[2.4/1] overflow-hidden md:block" style={{ WebkitMaskImage: "linear-gradient(to bottom,#000 62%,transparent 98%),linear-gradient(to right,transparent 0,#000 7%,#000 93%,transparent 100%)", WebkitMaskComposite: "source-in", maskImage: "linear-gradient(to bottom,#000 62%,transparent 98%),linear-gradient(to right,transparent 0,#000 7%,#000 93%,transparent 100%)", maskComposite: "intersect" }}>
            <span aria-hidden className="absolute left-[42%] top-[8%] h-[85%] w-[44%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(233,196,106,.30),transparent)]" />
            {HEADER_ORDER.map((l, i) => {
              const f = STAGE[l.slug];
              return (
                <motion.a
                  key={l.slug}
                  href={`#${l.slug}`}
                  aria-label={l.name}
                  initial={reduce ? false : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.2 + i * 0.12 }}
                  className="absolute inset-0 block"
                  style={{ zIndex: f.z }}
                >
                  <Image src={f.src ?? l.image} alt={`${l.name}, ${t(l.role)}`} width={f.iw} height={f.ih} quality={90} priority={i < 2} sizes="(min-width: 768px) 700px, 100vw" className="absolute max-w-none drop-shadow-[0_10px_24px_rgba(0,0,0,.45)]" style={{ left: `${f.left}%`, top: `${f.top}%`, width: `${f.w}%`, height: `${f.h}%` }} />
                </motion.a>
              );
            })}
          </div>
          {/* names, aligned to the heads above (desktop); a simple grid on phones */}
          <ul className="relative z-40 -mt-4 hidden h-24 md:block">
            {HEADER_ORDER.map((l) => (
              <li key={l.slug} className="absolute top-0 w-48 -translate-x-1/2 text-center" style={{ left: `${STAGE[l.slug].x}%` }}>
                <a href={`#${l.slug}`} className="group block">
                  <p className="font-heading text-[15px] font-bold leading-tight text-white transition group-hover:text-[#E9C46A]">{l.name}</p>
                  <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-white/65">{t(l.role)}</p>
                </a>
              </li>
            ))}
          </ul>
          {/* phones: a 2 x 2 grid, each trustee with their own portrait, name and role */}
          <ul className="grid grid-cols-2 gap-x-3 gap-y-7 md:hidden">
            {TRUSTEES.map((l) => (
              <li key={l.slug}>
                <a href={`#${l.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden border-b-2 border-[#E9C46A] bg-[radial-gradient(70%_60%_at_50%_30%,rgba(233,196,106,.38),rgba(233,196,106,.06)_70%,transparent)]">
                    <Face src={STAGE[l.slug]?.src ?? l.image} alt={`${l.name}, ${t(l.role)}`} pos="50% 0%" sizes="50vw" />
                  </div>
                  <div className="px-1 pt-3 text-center">
                    <p className="font-heading text-[14px] font-bold leading-tight text-white">{l.name}</p>
                    <p className="mt-1.5 text-[11.5px] leading-snug text-white/70">{t(l.role)}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="h-10 md:h-16" />
      </div>
      <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-[#E9C46A]/60 to-transparent" />
    </section>
  );
}

const FACT_ICON: Record<string, LucideIcon> = {
  Role: BadgeCheck, Education: GraduationCap, Centers: Landmark, Honour: Award, "Notable work": Sparkles, "Prior career": Briefcase, Joined: CalendarDays, Base: MapPin,
};
type Tab = "about" | "facts" | "expertise";

function TrusteeRow({ l, i }: { l: Leader; i: number }) {
  const t = useT();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("about");
  const flip = i % 2 === 1;
  const tabs: { id: Tab; label: string }[] = [
    { id: "about", label: "Story" },
    { id: "facts", label: "At a glance" },
    { id: "expertise", label: "Expertise" },
  ];
  return (
    <motion.article
      id={l.slug}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease }}
      className="relative scroll-mt-28 border-t border-[#C9962B]/35 py-12 first:border-t-0 md:py-16"
    >
      <div className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        {/* portrait: a sand panel, the whole figure, a gold frame set off to one side */}
        <div className={`lg:col-span-5 ${flip ? "lg:order-2" : ""}`}>
          <div className="relative mx-auto max-w-[380px]">
            <span aria-hidden className={`absolute -bottom-4 h-full w-full border border-[#C9962B]/60 ${flip ? "-left-4" : "-right-4"}`} />
            <div className="relative aspect-[4/5] overflow-hidden bg-[linear-gradient(180deg,#F8F1E0_0%,#EADCBC_100%)]">
              <span aria-hidden className="absolute left-1/2 top-[6%] h-[55%] w-[85%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.85),transparent)]" />
              <Image src={l.image} alt={l.name} fill quality={90} priority={i === 0} sizes="(min-width: 1024px) 380px, 90vw" className="object-contain object-bottom drop-shadow-[0_10px_14px_rgba(15,30,74,.25)]" />
            </div>
          </div>
        </div>

        {/* words */}
        <div className="lg:col-span-7">
          <Eyebrow>{t(l.role)}</Eyebrow>
          <h2 className="mt-4 font-heading text-[2rem] font-bold leading-[1.1] tracking-tight md:text-[2.8rem]" style={{ color: INK }}>{l.name}</h2>
          <p className="mt-4 text-[16px] leading-8 text-[#3B4468] md:text-[17px]">{t(l.intro)}</p>

          {l.quote && (
            <blockquote className="mt-6 border-l-2 border-[#C9962B] pl-5 font-serif-display text-[1.25rem] italic leading-8 md:text-[1.4rem]" style={{ color: INK }}>
              &ldquo;{t(l.quote)}&rdquo;
            </blockquote>
          )}

          <div role="tablist" aria-label={l.name} className="mt-8 flex gap-7 border-b border-[#0F1E4A]/15">
            {tabs.map((x) => (
              <button
                key={x.id}
                role="tab"
                aria-selected={tab === x.id}
                onClick={() => setTab(x.id)}
                className={`-mb-px border-b-2 pb-3 text-[12px] font-bold uppercase tracking-[0.16em] transition ${tab === x.id ? "border-[#C9962B] text-[#0F1E4A]" : "border-transparent text-[#0F1E4A]/50 hover:text-[#0F1E4A]"}`}
              >
                {t(x.label)}
              </button>
            ))}
          </div>

          <div className="mt-6 min-h-[200px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                role="tabpanel"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
              >
                {tab === "about" && <p className="text-[15.5px] leading-8 text-[#3B4468]">{t(l.about)}</p>}
                {tab === "facts" && (
                  <dl className="grid gap-x-8 sm:grid-cols-2">
                    {l.facts.map((f) => {
                      const Icon = FACT_ICON[f.label] ?? Sparkles;
                      return (
                        <div key={f.label} className="flex gap-3.5 border-b border-[#0F1E4A]/10 py-4">
                          <Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[#B98A25]" strokeWidth={1.6} />
                          <div>
                            <dt className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#A87A1E]">{t(f.label)}</dt>
                            <dd className="mt-1 text-[14px] leading-6" style={{ color: INK }}>{t(f.value)}</dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                )}
                {tab === "expertise" && (
                  <ul className="flex flex-wrap gap-2.5" aria-label={t("Areas of expertise")}>
                    {l.expertise.map((e) => (
                      <li key={e} className="border border-[#C9962B]/50 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0F1E4A] transition hover:bg-[#0F1E4A] hover:text-[#E9C46A]">{t(e)}</li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function TeamCard({ m, role }: { m: TeamMember; role?: string }) {
  const t = useT();
  return (
    <li className="group relative flex w-full transform-gpu items-center gap-4 overflow-hidden rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 transition duration-300 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:bg-white/[0.1] [@media(hover:hover)]:hover:ring-[#E9C46A]/55">
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#E9C46A] to-[#C9962B] opacity-60 transition [@media(hover:hover)]:group-hover:opacity-100" />
      <div className={`relative h-[5.25rem] w-[5.25rem] shrink-0 overflow-hidden rounded-full ring-2 ring-[#E9C46A]/80 ring-offset-2 ring-offset-[#0A1640] ${m.image ? "bg-[radial-gradient(80%_80%_at_50%_25%,#FBF1D4,#D9B25E)]" : "bg-[radial-gradient(80%_80%_at_50%_20%,#2A4BA8,#0A1640)]"}`}>
        {m.image ? (
          <Face src={m.image} alt={m.name} pos={m.pos ?? "50% 20%"} zoom={m.zoom ?? 1} sizes="170px" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center"><Initials name={m.name} /></span>
        )}
      </div>
      <div className="min-w-0">
        <h4 className="font-heading text-[15.5px] font-bold leading-snug text-white">{m.name}</h4>
        {role && <p className="mt-1 text-[12px] leading-snug text-[#E9C46A]/90">{t(role)}</p>}
      </div>
    </li>
  );
}

export default function LeadershipView() {
  const t = useT();
  return (
    <PageLayout background={IVORY}>
      <main>
        <Hero />

        {/* trustees */}
        <section className="relative overflow-hidden" style={{ background: IVORY }}>
          <div aria-hidden className="pointer-events-none absolute -left-40 top-40 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(233,196,106,.22),transparent)]" />
          <div aria-hidden className="pointer-events-none absolute -right-40 bottom-40 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(49,87,192,.10),transparent)]" />
          <div className="relative mx-auto max-w-6xl px-5 py-16 md:py-24">
            <div className="mx-auto mb-14 max-w-2xl text-center md:mb-20">
              <Eyebrow center>{t("The Trustees")}</Eyebrow>
              <h2 className="mt-4 font-heading text-3xl font-bold leading-[1.15] tracking-tight md:text-[2.6rem]" style={{ color: INK }}>{t("Guided by Srila Prabhupada's vision")}</h2>
            </div>
            <div className="space-y-0">
              {TRUSTEES.map((l, i) => (
                <TrusteeRow key={l.slug} l={l} i={i} />
              ))}
            </div>
          </div>
        </section>

        {/* management team: one line per role */}
        <section className="relative isolate overflow-hidden bg-[#0A1640] text-white">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_50%_0%,rgba(233,196,106,.16),transparent_70%),radial-gradient(40%_30%_at_100%_100%,rgba(49,87,192,.4),transparent_70%)]" />
          <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <Eyebrow center light>{t("Hare Krishna Vaikuntham")}</Eyebrow>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight md:text-[2.6rem]">{t("Temple Management")} <span className="font-serif-display font-normal italic text-[#E9C46A]">{t("Devotees")}</span></h2>
              <p className="mt-4 text-[15px] leading-8 text-white/70">{t("The devotees who manage the temple every day, in worship, service and outreach, as an offering to Lord Krishna.")}</p>
            </div>
            <div className="mt-12 space-y-12 md:mt-16 md:space-y-14">
              {TEAM_GROUPS.map((g) => (
                <div key={g.title + (g.note ?? "")}>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <h3 className="font-heading text-[13px] font-bold uppercase tracking-[0.24em] text-[#E9C46A]">{t(g.title)}</h3>
                    {g.note && <span className="text-[13px] text-white/70">{t(g.note)}</span>}
                    <span aria-hidden className="hidden h-px min-w-[3rem] flex-1 bg-gradient-to-r from-[#E9C46A]/50 to-transparent sm:block" />
                    <span className="text-[11px] font-semibold tracking-wider text-white/40">{String(g.members.length).padStart(2, "0")}</span>
                  </div>
                  <ul className="mt-5 flex flex-wrap gap-4">
                    {g.members.map((m) => (
                      <TeamCard key={m.name} m={m} role={m.role} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* onward */}
        <section style={{ background: IVORY }}>
          <div className="mx-auto max-w-4xl px-5 py-16 text-center md:py-20">
            <Eyebrow center>{t("Continue")}</Eyebrow>
            <h2 className="mt-4 font-heading text-2xl font-bold md:text-3xl" style={{ color: INK }}>{t("Meet the wider family of the movement")}</h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {[
                { href: "/governance", label: "Governing Council" },
                { href: "/acharyas", label: "Our Acharyas" },
                { href: "/centers", label: "Our Centers" },
              ].map((b) => (
                <Link key={b.href} href={b.href} className="group inline-flex items-center gap-2 rounded-full bg-[#0F1E4A] px-6 py-3 text-[13px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_14px_30px_-14px_rgba(15,30,74,.8)] transition hover:bg-[#16307A]">
                  {t(b.label)}
                  <ArrowRight className="h-4 w-4 text-[#E9C46A] transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PageLayout>
  );
}
