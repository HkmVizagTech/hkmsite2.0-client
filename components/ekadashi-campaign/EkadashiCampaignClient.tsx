"use client";

import { cleanPan, isValidPan, PAN_INPUT_PROPS, PAN_MESSAGE } from "@/lib/pan";
import { cleanMobile } from "@/lib/phone";
import { useState, useEffect } from "react";
import { useAttribution } from "@/lib/useAttribution";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Loader2, ShieldCheck, User, Phone, Mail, Check, Copy,
  UtensilsCrossed, Heart, BookOpen, Flower2,
  ChevronDown, ArrowRight, CalendarDays, Moon, Sunrise,
} from "lucide-react";
import PageLayout from "@/components/PageLayout";
import SectionHeading from "@/components/site/SectionHeading";
import AddressForm from "@/components/AddressForm";
import DonorExtrasFields from "@/components/DonorExtrasFields";
import WhatsAppFloatButton from "@/components/WhatsAppFloatButton";
import { useRazorpayPreload } from "@/lib/useRazorpayPreload";
import { newEventId, getMetaBrowserData, trackPurchase } from "@/lib/metaPixel";
import type { PrasadamAddress } from "@/components/AddressForm";
import { useDonorPrefill } from "@/lib/donorPrefill";
import { Mandala } from "@/components/festival/FestivalDecor";
import FounderSection from "@/components/sqft-campaign/FounderSection";
import { unitImpact } from "@/lib/sevaConfig";
import type { EkadashiCampaign, EkadashiSeva } from "@/lib/ekadashiCampaign";
import { ekadashiAnchor, formatEkadashiDate, type EkadashiDate, type EkadashiSchedule } from "@/lib/ekadashiDates";
import { useUpiFallback } from "@/components/UpiFallbackDialog";
import { prefillEmail } from "@/lib/razorpayPrefill";
import { usePreacherLink } from "@/lib/usePreacherLink";
import PreacherNoPrasadamNote from "@/components/PreacherNoPrasadamNote";

type RazorpayConstructor = new (options: Record<string, unknown>) => { open: () => void };

const apiBase = () =>
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");

const SOURCE_PAGE = "/ekadashi";

const R2 = "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library";
const DEITY_PHOTO = "/ekadashi/radha-madan-mohan.webp";
/** Posters with lettering on the left: zoom to the temple on the right so no words are cut. */
const POSTER_SEVAS = new Set(["brick", "sqft"]);

/** Photo shown on each seva choice (by seva key); any other seva falls back to the Deity photo. */
const SEVA_PHOTOS: Record<string, string> = {
  annadan: `${R2}/1783677363792-1783677363601-462395264797134589073566144398536696847591n.jpg`,
  gau: `${R2}/1783676646237-1783676645536-ChatGPTImageJul102026031357PM.png`,
  brick: `${R2}/1790226869681-1790226868033-cardbrick.webp`,
  sqft: `${R2}/1790226868531-1790226867774-cardsft.webp`,
  "sadhu-bhojan": `${R2}/1790144104776-1790144104666-sadhuBhojan.webp`,
};

const inputWrapClass = "relative";
const inputIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vk-400";
const inputClass = "vk-input pl-10";
const labelClass = "mb-1.5 block text-[13px] font-semibold text-ink/80";
const stepLabelClass = "mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-vk-700";
const addOnBoxClass = "rounded-xl border border-vk-100 bg-vk-50/60 px-3.5 py-3";
const addOnLabelClass = "flex cursor-pointer items-start gap-2.5 text-[13px] font-medium text-ink";

// The smallest offering card shown on this page. Smaller amounts are not offered as cards (a donor
// can still type any amount in "Other amount").
const MIN_TIER = 1000;

/**
 * Drops offering cards below the minimum. When a per-unit seva (meals, plates) loses a small card this way, it
 * starts at exactly the minimum instead. Brick (1,500) and Square Foot (2,100) start at the price of one unit.
 */
const raiseTiers = (list: EkadashiSeva[]): EkadashiSeva[] =>
  list.map((seva) => {
    if (seva.tiers.length === 0) return seva;
    let tiers = seva.tiers.filter((t) => t.amount >= MIN_TIER);
    const removedSmall = tiers.length < seva.tiers.length;
    if (seva.unit && removedSmall && (tiers.length === 0 || tiers[0].amount > MIN_TIER)) tiers = [{ amount: MIN_TIER }, ...tiers];
    // The pre-selected card may have been removed; keep exactly one default.
    if (!tiers.some((t) => t.default)) tiers = tiers.map((t, i) => (i === 0 ? { ...t, default: true } : { ...t, default: false }));
    return { ...seva, tiers };
  });

// The tier pre-selected when a seva is first shown. Falls back to the first
// tier when none is explicitly flagged as the default.
const defaultTierIndex = (seva: EkadashiSeva) => {
  const i = seva.tiers.findIndex((t) => t.default);
  return i === -1 ? 0 : i;
};

const daysLabel = (n: number) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);

/** The moon as it looks on Ekadashi: nearly full in the bright (Shukla) fortnight, a thin crescent in the dark (Krishna) one. */
function EkadashiMoon({ paksha, className = "" }: { paksha: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="10.5" fill="#1f3a8a" />
      <path d={paksha === "Shukla" ? "M12 2A10 10 0 0 1 12 22A6 10 0 0 1 12 2Z" : "M12 2A10 10 0 0 0 12 22A6 10 0 0 1 12 2Z"} fill="#FBD46B" />
    </svg>
  );
}

/** Every Ekadashi of the year as an equal card. Plain text and <time> tags, so search engines read every date. */
function DateCards({ rows, today, nextDate, onDonate }: { rows: EkadashiDate[]; today: string; nextDate?: string; onDonate: () => void }) {
  // The closing card fills whatever is left of the last row, so the grid never ends with a hole.
  const fillLg = ["lg:col-span-3", "lg:col-span-2", "lg:col-span-1"][rows.length % 3];
  const fillSm = rows.length % 2 === 0 ? "sm:col-span-2" : "sm:col-span-1";
  return (
    <ul className="grid gap-3.5 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
      {rows.map((d) => {
        const isNext = d.date === nextDate;
        const past = d.date < today;
        const [paranaDay, paranaTime] = d.parana.split(", ");
        return (
          <li
            key={d.date}
            id={ekadashiAnchor(d)}
            className={`flex scroll-mt-28 flex-col overflow-hidden rounded-3xl bg-white transition-shadow ${
              isNext ? "shadow-lift ring-2 ring-[hsl(var(--gold))]" : "shadow-card ring-1 ring-vk-100 hover:shadow-lift hover:ring-vk-300"
            }`}
          >
            <div className="relative flex flex-1 items-center gap-4 p-4 md:p-5">
              <time
                dateTime={d.date}
                className={`flex h-[84px] w-[76px] shrink-0 flex-col items-center justify-center rounded-2xl ${
                  isNext ? "bg-gradient-gold text-ink" : past ? "bg-vk-100 text-vk-800/70" : "bg-gradient-to-br from-[#2a4db0] to-[#4470dc] text-white"
                }`}
              >
                <span className="font-heading text-[2.1rem] font-extrabold leading-none tracking-[-0.03em]">{Number(d.date.slice(8))}</span>
                <span className={`mt-1.5 text-sm font-bold leading-none ${isNext || past ? "" : "text-[#FBD46B]"}`}>{formatEkadashiDate(d.date, { month: "short" })}</span>
              </time>
              <div className="min-w-0 flex-1">
                <h3 className={`font-heading text-[17px] font-bold leading-snug ${past ? "text-ink/65" : "text-vk-800"}`}>{d.name}</h3>
                {d.alias && <p className="text-[13px] leading-snug text-ink/65">{d.alias}</p>}
                <p className="mt-1.5 flex items-center gap-1.5 text-[13px] leading-snug text-ink/75">
                  <EkadashiMoon paksha={d.paksha} className="h-[18px] w-[18px] shrink-0" />
                  {formatEkadashiDate(d.date, { weekday: "long" })}, {d.paksha} paksha
                </p>
                {d.nirjala && <p className="mt-1 text-[13px] font-semibold leading-snug text-[hsl(var(--gold-deep))]">{d.fast}</p>}
              </div>
              {isNext && <span className="absolute right-0 top-0 rounded-bl-2xl bg-vk-700 px-3.5 py-1.5 text-xs font-bold leading-none text-white">{d.date === today ? "Today" : "Next"}</span>}
            </div>
            <div className={`flex items-center justify-between gap-3 px-4 py-2.5 text-[13px] md:px-5 ${isNext ? "bg-[hsl(var(--gold)/0.18)]" : "bg-vk-50"}`}>
              <span className="flex items-center gap-1.5 whitespace-nowrap text-ink/75">
                <Sunrise aria-hidden className="h-4 w-4 shrink-0 text-[hsl(var(--gold-deep))]" /> Parana {paranaDay}
              </span>
              <span className={`whitespace-nowrap font-bold ${past ? "text-ink/65" : "text-vk-800"}`}>{paranaTime?.replace(/ (AM|PM) – (.*) \1$/, " – $2 $1")}</span>
            </div>
          </li>
        );
      })}
      <li className={`relative isolate flex flex-col items-start justify-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a4db0] to-[#3a62cf] p-5 text-white sm:flex-row sm:items-center sm:justify-between md:px-7 ${fillSm} ${fillLg}`}>
        <Mandala className="absolute -right-16 top-1/2 -z-10 h-72 w-72 -translate-y-1/2 opacity-70" />
        <p className="max-w-sm font-heading text-lg font-bold leading-snug">Offer a seva on any Ekadashi, wherever you are.</p>
        <button type="button" onClick={onDonate} className="vk-btn-gold h-12 shrink-0 px-6 text-[15px] font-bold">
          Offer seva
        </button>
      </li>
    </ul>
  );
}

const OBSERVE_STEPS = [
  { icon: UtensilsCrossed, title: "Fast from grains and beans", text: "Ekadashi is kept by avoiding grains and beans. Many devotees also fast fully, as their health allows." },
  { icon: Heart, title: "Chant the Holy Names", text: "Chant extra rounds of the Hare Krishna Maha-mantra and spend the day remembering Lord Vishnu." },
  { icon: BookOpen, title: "Hear and read", text: "Read the Bhagavad-gita and Srimad-Bhagavatam, or listen to the glories of the Lord and His devotees." },
  { icon: Flower2, title: "Serve and give", text: "Offer seva and charity. A gift made on Ekadashi, such as prasadam for others, carries special merit." },
];

interface EkadashiCampaignClientProps {
  campaign: EkadashiCampaign;
  /** Next Ekadashi and the year's dates, worked out on the server. */
  schedule: EkadashiSchedule;
  faqs: { q: string; a: string }[];
}

export default function EkadashiCampaignClient({ campaign, schedule, faqs }: EkadashiCampaignClientProps) {
  const router = useRouter();
  const attribution = useAttribution(SOURCE_PAGE);
  const razorpayReady = useRazorpayPreload();
  const { offerUpi, upiFallbackDialog } = useUpiFallback();

  // Every visit lands on the seva cards, on desktop and phones. Images and fonts can move the page after the first
  // scroll, so the position is checked again and corrected. A visitor who starts scrolling is never fought, and a
  // link to a section (#ekadashi-dates) is left alone.
  useEffect(() => {
    if (window.location.hash && window.location.hash !== "#donate") return;
    const timers: number[] = [];
    const events = ["touchstart", "wheel", "keydown", "mousedown"];
    const stop = () => {
      timers.forEach((id) => window.clearTimeout(id));
      events.forEach((ev) => window.removeEventListener(ev, stop));
    };
    events.forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
    const go = (behavior: ScrollBehavior) => {
      const el = document.getElementById("donate");
      if (!el) return;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(el.getBoundingClientRect().top - margin) > 24) el.scrollIntoView({ behavior, block: "start" });
    };
    timers.push(window.setTimeout(() => go("smooth"), 400), window.setTimeout(() => go("auto"), 1700), window.setTimeout(() => go("auto"), 3200), window.setTimeout(stop, 3400));
    return stop;
  }, []);

  const { next, daysAway, today, year, thisYear } = schedule;

  const sevas = campaign.sevas.length > 0
    ? raiseTiers(campaign.sevas)
    : [{ key: "general", label: "General Seva", icon: "🛕", sevaName: "General Seva", category: "GENERAL", tiers: [] }];
  const [sevaIndex, setSevaIndex] = useState(0);
  const [tierIndex, setTierIndex] = useState(() => defaultTierIndex(sevas[0]));
  const [customAmount, setCustomAmount] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", mobile: "", panNumber: "", sevakName: "", dob: "", dedicationOccasion: "", dedicationNote: "" });
  const [want80G, setWant80G] = useState(false);
  const [wantsMahaPrasadam, setWantsMahaPrasadam] = useState(false);
  const hasPreacherLink = usePreacherLink();
  const [address, setAddress] = useState<PrasadamAddress>({ street: "", city: "", state: "", pincode: "", country: "India" });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showSticky, setShowSticky] = useState(false);

  // Donor pre-fill: logged-in profile auto-fills name/email/mobile; a
  // returning donor's phone lookup fills the same fields after they type
  // their 10-digit number. PAN/address are filled only when 80G/prasadam
  // are selected.
  const { lookupHint, handle80GToggle, handlePrasadamToggle } = useDonorPrefill({
    form,
    setForm,
    onMahaPrasadamSelect: (saved) => {
      setAddress((a) => {
        const blank = !a.street && !a.city && !a.state && !a.pincode;
        return blank ? ({ ...saved } as PrasadamAddress) : a;
      });
    },
  });

  useEffect(() => {
    const check = () => {
      const el = document.getElementById("donate");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pastForm = rect.bottom < 0;
      setShowSticky(pastForm);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const selectedSeva = sevas[sevaIndex];
  const customOnly = selectedSeva.tiers.length === 0;
  const finalAmount =
    useCustom || customOnly
      ? Number(customAmount) || 0
      : selectedSeva.tiers[tierIndex]?.amount || 0;
  const customImpact =
    (useCustom || customOnly) ? unitImpact(finalAmount, selectedSeva.unit) : null;

  useEffect(() => {
    if (finalAmount <= 999) {
      if (want80G) setWant80G(false);
      if (wantsMahaPrasadam) {
        setWantsMahaPrasadam(false);
        setAddress({ street: "", city: "", state: "", pincode: "", country: "India" });
      }
    }
  }, [finalAmount, want80G, wantsMahaPrasadam]);

  // Switching seva resets the amount selection. Open-amount sevas (General)
  // go straight to the custom input.
  const selectSeva = (i: number) => {
    setSevaIndex(i);
    setTierIndex(defaultTierIndex(sevas[i]));
    setUseCustom(sevas[i].tiers.length === 0);
    setCustomAmount("");
  };

  const scrollToDonate = () => {
    document.getElementById("donate")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCopy = (field: string, value: string) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (finalAmount < 1) {
      setStatus({ type: "error", message: "Please select a valid amount." });
      return;
    }
    if (!form.name.trim()) {
      setStatus({ type: "error", message: "Please fill in your name and phone number." });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setStatus({ type: "error", message: "Please enter a valid 10-digit mobile number." });
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: "error", message: "Please enter a valid email address, or leave it blank." });
      return;
    }
    if (want80G && !isValidPan(form.panNumber)) {
      setStatus({ type: "error", message: form.panNumber.trim() ? PAN_MESSAGE : "PAN number is required for an 80G receipt." });
      return;
    }
    if (wantsMahaPrasadam && (!address.street.trim() || !address.city.trim() || !address.state.trim() || !/^\d{6}$/.test(address.pincode.trim()))) {
      setStatus({ type: "error", message: "Please complete the delivery address (door no./area, city, state and a valid 6-digit PIN code) for Maha Prasadam." });
      return;
    }

    setSubmitting(true);
    try {
      const metaEventId = newEventId();
      const metaBrowser = getMetaBrowserData();
      const orderRes = await fetch(`${apiBase()}/payments/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: "default",
          sourcePage: SOURCE_PAGE,
          // Page hero banner — used as the header image of the pending-payment WhatsApp reminder.
          bannerImage: campaign.heroImage,
          utm: attribution.payload().utm,
          type: selectedSeva.category,
          sevaName: selectedSeva.sevaName,
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          mobile: form.mobile.trim(),
          amount: finalAmount,
          sevakName: form.sevakName.trim() || undefined,
          // `dob` stays a real date of birth only; the date for any other occasion travels as dedicationDate.
          dob: form.dedicationOccasion === "birthday" ? form.dob || undefined : undefined,
          dedicationOccasion: form.dedicationOccasion || undefined,
          dedicationNote: form.dedicationOccasion === "other" ? form.dedicationNote.trim() || undefined : undefined,
          dedicationDate: form.dedicationOccasion ? form.dob || undefined : undefined,
          certificate: want80G,
          panNumber: want80G ? cleanPan(form.panNumber) : undefined,
          mahaprasadam: wantsMahaPrasadam,
          prasadamAddress: wantsMahaPrasadam
            ? { street: address.street.trim(), city: address.city.trim(), state: address.state.trim(), pincode: address.pincode.trim(), country: "India" }
            : undefined,
          metaEventId,
          metaFbp: metaBrowser.fbp,
          metaFbc: metaBrowser.fbc,
        }),
      });

      if (!orderRes.ok) throw new Error("Unable to create payment order. Please try again.");
      const order = await orderRes.json();

      await razorpayReady();
      const win = window as unknown as { Razorpay?: RazorpayConstructor };
      if (!win.Razorpay) {
        offerUpi({ donationId: order.donationId, orderId: order.orderId, amount: finalAmount, campaign: `Ekadashi — ${selectedSeva.sevaName}`, donorName: form.name });
        return;
      }

      new win.Razorpay({
        key: order.key,
        amount: Math.round(finalAmount * 100),
        currency: "INR",
        name: "Hare Krishna Movement Vizag",
        description: `${selectedSeva.sevaName} — Hare Krishna Vaikuntham`,
        order_id: order.orderId,
        prefill: { name: form.name, email: prefillEmail(form.email), contact: form.mobile },
        notes: { sourcePage: SOURCE_PAGE, sevaName: selectedSeva.sevaName, sevaType: selectedSeva.category },
        handler: async (response: Record<string, string>) => {
          try {
            const verifyRes = await fetch(`${apiBase()}/payments/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                donationId: order.donationId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (!verifyRes.ok) throw new Error("Payment verification failed.");
            trackPurchase({ value: finalAmount, eventId: metaEventId, content_name: selectedSeva.sevaName });
            router.push(`/ekadashi/thank-you?seva=${encodeURIComponent(selectedSeva.sevaName)}&amount=${finalAmount}`);
          } catch (err) {
            setStatus({
              type: "error",
              message: err instanceof Error ? err.message : "Payment verification failed.",
            });
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            offerUpi({ donationId: order.donationId, orderId: order.orderId, amount: finalAmount, campaign: `Ekadashi — ${selectedSeva.sevaName}`, donorName: form.name });
          },
        },
        theme: { color: "#D69E2E" },
      }).open();
    } catch (err) {
      setStatus({ type: "error", message: err instanceof Error ? err.message : "Something went wrong." });
      setSubmitting(false);
    }
  };

  const bankLabelValues: Array<[string, string]> = [
    ["Beneficiary", campaign.bankDetails.beneficiaryName],
    ["Bank", campaign.bankDetails.bankName],
    ["Account No.", campaign.bankDetails.accountNumber],
    ["IFSC", campaign.bankDetails.ifsc],
  ];

  return (
    <PageLayout>
      {upiFallbackDialog}
      <WhatsAppFloatButton />
      <main className="bg-white pt-[var(--header-h)] dark:bg-background">
        {/* ── Hero: what the page is, and when the next Ekadashi falls ── */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#2a4db0] via-[#3a62cf] to-[#2f56c4] text-white">
          <Mandala className="absolute -top-20 left-1/2 -z-10 -ml-[14rem] h-[28rem] w-[28rem] opacity-70 lg:-right-20 lg:-top-24 lg:left-auto lg:ml-0 lg:h-[48rem] lg:w-[48rem]" />
          <div className="vk-container grid items-center gap-7 pb-24 pt-7 md:pb-32 md:pt-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
            <div className="min-w-0 max-lg:mx-auto max-lg:w-full max-lg:max-w-xl">
              <h1 className="max-lg:text-center font-heading text-[2.1rem] font-extrabold leading-[1.1] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.5rem]">
                Offer seva on {next?.name ?? "Ekadashi"}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/90 max-lg:text-center md:text-lg">
                On this holy day so dear to Lord Vishnu, even a small offering made with love reaches His lotus feet. <strong className="font-bold text-[#FFE08A]">Feed His devotees</strong>, <strong className="font-bold text-[#FFE08A]">serve His beloved cows</strong> and <strong className="font-bold text-[#FFE08A]">offer seva for the Sri Sri Srinivasa Govinda Temple</strong>, and may Sri Sri Radha Madan Mohan bless you and your family.
              </p>

              {next && (
                <div className="mt-6 max-w-xl rounded-3xl bg-white p-5 text-ink shadow-lift max-lg:mx-auto md:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex min-w-0 items-center gap-3">
                      <CalendarDays aria-hidden className="h-7 w-7 shrink-0 text-[hsl(var(--gold-deep))]" />
                      <time dateTime={next.date} className="font-heading text-lg font-extrabold leading-tight tracking-[-0.01em] text-vk-800 md:text-2xl">{formatEkadashiDate(next.date)}</time>
                    </p>
                    <span className="shrink-0 rounded-full bg-gradient-gold px-3.5 py-1.5 text-[13px] font-bold text-ink">{daysLabel(daysAway)}</span>
                  </div>
                  <p className="mt-3.5 flex items-start gap-3 border-t border-vk-100 pt-3.5 text-sm leading-snug text-ink/75">
                    <Sunrise aria-hidden className="mx-1 h-5 w-5 shrink-0 text-[hsl(var(--gold-deep))]" />
                    <span>Break fast (parana) <span className="font-semibold text-ink">{next.parana}</span></span>
                  </p>
                </div>
              )}

              <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap max-lg:sm:justify-center">
                <button type="button" onClick={scrollToDonate} className="vk-btn-gold h-[3.25rem] px-7 text-base font-bold">
                  Choose your seva
                </button>
                <a href="#ekadashi-dates" className="vk-btn-ghost-light h-[3.25rem] px-6 text-[15px]">
                  Ekadashi dates {year}
                </a>
              </div>
              <p className="mt-4 flex items-center gap-2 text-sm text-white/90 max-lg:justify-center">
                <ShieldCheck aria-hidden className="h-[18px] w-[18px] shrink-0 text-[hsl(var(--gold))]" /> Secure payment by Razorpay, with 80G receipt available
              </p>
            </div>

            <div className="order-first mx-auto w-full max-w-[250px] sm:max-w-[300px] lg:order-none lg:max-w-[380px]">
              <div className="overflow-hidden rounded-b-[28px] rounded-t-[999px] border-[5px] border-[hsl(var(--gold))] bg-white shadow-2xl lg:border-[6px]">
                <div className="relative aspect-[4/5]">
                  <Image src={DEITY_PHOTO} alt="Sri Sri Radha Madan Mohan, Hare Krishna Vaikuntham, Visakhapatnam" fill priority sizes="(max-width: 1024px) 300px, 380px" className="object-cover object-top" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Donation form, overlapping the hero ── */}
        <section id="donate" className="relative z-10 -mt-16 scroll-mt-[calc(var(--header-h)+14px)] pb-12 md:-mt-20 md:pb-20">
          <div className="vk-container max-w-5xl">
            <h2 className="sr-only">{campaign.formHeading}</h2>
            <div className="overflow-hidden rounded-3xl border border-vk-100 bg-white shadow-lift">
              {/* Amount summary strip */}
              <div className="flex items-center justify-between gap-3 bg-gradient-to-br from-[#1f3a8a] to-[#2f56c4] px-5 py-4 text-white sm:px-7">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
                    You&apos;re offering
                  </p>
                  <p className="text-lg font-bold text-white">
                    {selectedSeva.label}
                  </p>
                </div>
                <p className="shrink-0 font-heading text-2xl font-extrabold text-[hsl(var(--gold))] sm:text-3xl">
                  ₹{finalAmount > 0 ? finalAmount.toLocaleString("en-IN") : "0"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-6 p-4 sm:p-6 lg:grid-cols-2 lg:gap-8">
                  {/* Step 1 — Choose Seva */}
                  <div className="lg:col-span-2">
                    <p className={stepLabelClass}>
                      Choose Seva
                    </p>
                    <div className="grid grid-cols-6 gap-2.5 md:grid-cols-5 md:gap-3">
                      {sevas.map((seva, i) => (
                        <button
                          key={seva.key}
                          type="button"
                          onClick={() => selectSeva(i)}
                          aria-pressed={sevaIndex === i}
                          className={`group col-span-2 flex flex-col overflow-hidden rounded-2xl md:col-span-1 ${i > 2 ? "max-md:col-span-3" : ""} border text-center transition-all ${
                            sevaIndex === i
                              ? "border-vk-600 bg-vk-50 ring-2 ring-vk-600/30"
                              : "border-vk-200 bg-white hover:border-vk-400"
                          }`}
                        >
                          <span className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-vk-100">
                            <Image src={SEVA_PHOTOS[seva.key] ?? DEITY_PHOTO} alt="" fill sizes="(max-width: 768px) 60vw, 400px" className={`object-cover transition-transform duration-500 ${POSTER_SEVAS.has(seva.key) ? "origin-[100%_60%] scale-[1.75] object-right" : "object-[50%_25%] group-hover:scale-105"}`} />
                            {sevaIndex === i && (
                              <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-gold text-ink"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
                            )}
                          </span>
                          <span className="flex min-h-[40px] w-full flex-1 items-center justify-center px-1.5 py-2 text-xs font-bold leading-tight text-vk-800 md:text-sm">
                            {seva.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                {/* Left: amount selection */}
                <div className="min-w-0 space-y-5">
                  {/* Step 2 — Choose Amount */}
                  <div>
                    <p className={stepLabelClass}>
                      Choose Amount
                    </p>
                    {!customOnly && (
                      <div className="grid grid-cols-2 gap-2">
                        {selectedSeva.tiers.map((tier, i) => (
                          <button
                            key={tier.amount}
                            type="button"
                            onClick={() => { setUseCustom(false); setTierIndex(i); }}
                            aria-pressed={!useCustom && tierIndex === i}
                            className={`min-h-[52px] rounded-xl border px-3 py-2.5 text-left transition-all ${
                              !useCustom && tierIndex === i
                                ? "border-vk-500 bg-vk-50 ring-2 ring-vk-500/20"
                                : "border-vk-200 bg-white hover:border-vk-400"
                            }`}
                          >
                            <span className="block text-base font-extrabold text-vk-700">
                              ₹{tier.amount.toLocaleString("en-IN")}
                            </span>
                            {(selectedSeva.unit
                              ? unitImpact(tier.amount, selectedSeva.unit, true)
                              : tier.label) && (
                              <span className="block text-[11px] leading-snug text-muted-foreground">
                                {selectedSeva.unit
                                  ? unitImpact(tier.amount, selectedSeva.unit, true)
                                  : tier.label}
                              </span>
                            )}
                            {tier.popular && (
                              <span className="mt-1 inline-block rounded-full bg-[hsl(var(--gold))] px-2 py-0.5 text-[10px] font-bold text-ink">
                                Most Donated
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Custom / open amount */}
                    <div className={customOnly ? "" : "mt-3"}>
                      <label htmlFor="custom-amount" className={labelClass}>
                        {customOnly ? "Enter amount" : "Enter custom amount"}
                      </label>
                      <div
                        className={`flex h-11 items-center gap-2 rounded-xl border px-3.5 transition-all ${
                          useCustom || customOnly
                            ? "border-vk-500 bg-vk-50 ring-2 ring-vk-500/20"
                            : "border-dashed border-vk-200 bg-white focus-within:border-vk-500"
                        }`}
                      >
                        <span className="text-sm font-semibold text-vk-700">₹</span>
                        <input
                          id="custom-amount"
                          type="number"
                          min={101}
                          placeholder="Enter any amount"
                          value={customAmount}
                          onFocus={() => setUseCustom(true)}
                          onChange={(e) => {
                            setUseCustom(true);
                            setCustomAmount(e.target.value);
                          }}
                          className="h-full w-full min-w-0 bg-transparent text-[15px] font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>
                    {customImpact && (
                      <p className="mt-2 rounded-xl bg-vk-50 px-3.5 py-2 text-xs font-semibold text-vk-700">
                        🙏 {customImpact}
                      </p>
                    )}
                  </div>

                  {/* Bank transfer */}
                  <details className="group rounded-xl border border-vk-100 bg-vk-50/60 px-3.5 py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[13px] font-semibold text-ink">
                      Prefer a direct bank transfer?
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vk-100 text-vk-700 transition-transform group-open:rotate-180">
                        <ChevronDown className="h-3.5 w-3.5" />
                      </span>
                    </summary>
                    <div className="mt-3 space-y-2 rounded-xl bg-white p-3">
                      {bankLabelValues.map(([label, value]) => (
                        <div key={label} className="flex items-center justify-between gap-2 text-xs">
                          <span className="shrink-0 text-muted-foreground">{label}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(label, value)}
                            className="flex min-w-0 items-center gap-1.5 break-all text-right font-semibold text-ink hover:text-vk-600"
                          >
                            {value}
                            {copiedField === label ? (
                              <Check className="h-3 w-3 shrink-0 text-green-600" />
                            ) : (
                              <Copy className="h-3 w-3 shrink-0 text-vk-400" />
                            )}
                          </button>
                        </div>
                      ))}
                      <p className="pt-1 text-[11px] leading-relaxed text-muted-foreground">
                        Email your transaction reference and PAN (for 80G) to{" "}
                        <a href={`mailto:${campaign.email}`} className="break-all font-semibold text-vk-600 hover:underline">
                          {campaign.email}
                        </a>
                        .
                      </p>
                    </div>
                  </details>
                </div>

                {/* Right: details, add-ons, submit */}
                <div className="flex min-w-0 flex-col space-y-3">
                  <p className={`${stepLabelClass} !mb-0`}>Your Details</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="donor-name" className={labelClass}>Full name</label>
                      <div className={inputWrapClass}>
                        <User className={inputIconClass} />
                        <input
                          id="donor-name"
                          type="text"
                          required
                          placeholder="Your name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="donor-mobile" className={labelClass}>Mobile number</label>
                      <div className={inputWrapClass}>
                        <Phone className={inputIconClass} />
                        <input
                          id="donor-mobile"
                          type="tel"
                          required
                          maxLength={10}
                          inputMode="numeric"
                          placeholder="10-digit mobile"
                          value={form.mobile}
                          onChange={(e) => setForm({ ...form, mobile: cleanMobile(e.target.value) })}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {lookupHint}

                  <div>
                    <label htmlFor="donor-email" className={labelClass}>Email address (optional)</label>
                    <div className={inputWrapClass}>
                      <Mail className={inputIconClass} />
                      <input
                        id="donor-email"
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <DonorExtrasFields
                    sevakName={form.sevakName}
                    dob={form.dob}
                    onSevakNameChange={(v) => setForm((f) => ({ ...f, sevakName: v }))}
                    onDobChange={(v) => setForm((f) => ({ ...f, dob: v }))}
                    occasion={form.dedicationOccasion}
                    occasionNote={form.dedicationNote}
                    onOccasionChange={(v) => setForm((f) => ({ ...f, dedicationOccasion: v }))}
                    onOccasionNoteChange={(v) => setForm((f) => ({ ...f, dedicationNote: v }))}
                    collapsible
                  />

                  {/* 80G */}
                  {finalAmount > 999 && (
                    <div className={addOnBoxClass}>
                      <label className={addOnLabelClass}>
                        <input
                          type="checkbox"
                          checked={want80G}
                          onChange={(e) => {
                            setWant80G(e.target.checked);
                            handle80GToggle(e.target.checked);
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-vk-700"
                        />
                        I need an 80G tax exemption receipt
                      </label>
                      {want80G && (
                        <input
                          id="donor-pan"
                          type="text"
                          placeholder="PAN number *"
                          value={form.panNumber}
                          {...PAN_INPUT_PROPS}
                          onChange={(e) => setForm({ ...form, panNumber: cleanPan(e.target.value) })}
                          className="vk-input mt-2.5 uppercase"
                        />
                      )}
                    </div>
                  )}

                  {/* Maha Prasadam */}
                  {finalAmount > 999 && hasPreacherLink && <PreacherNoPrasadamNote />}
                  {finalAmount > 999 && !hasPreacherLink && (
                    <div className={addOnBoxClass}>
                      <label className={addOnLabelClass}>
                        <input
                          type="checkbox"
                          checked={wantsMahaPrasadam}
                          onChange={(e) => {
                            setWantsMahaPrasadam(e.target.checked);
                            handlePrasadamToggle(e.target.checked);
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-vk-700"
                        />
                        🙏 I&apos;d like Maha Prasadam delivered
                      </label>
                      {wantsMahaPrasadam && <AddressForm address={address} setAddress={setAddress} />}
                    </div>
                  )}

                  {status && (
                    <p
                      className={`rounded-xl px-3.5 py-2.5 text-[13px] font-medium ${
                        status.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"
                      }`}
                    >
                      {status.message}
                    </p>
                  )}

                  <div className="flex-1" />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="vk-btn-gold h-12 w-full text-[15px] font-bold disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Processing…
                      </>
                    ) : (
                      <>Donate ₹{finalAmount > 0 ? finalAmount.toLocaleString("en-IN") : "—"}</>
                    )}
                  </button>
                  <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-vk-500" />
                    Secure payment via Razorpay · UPI, cards &amp; netbanking accepted
                  </p>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* ── Why Donate on Ekadashi ── */}
        <section className="vk-section">
          <div className="vk-container max-w-6xl">
            <SectionHeading align="center" title={`Why donate on ${campaign.campaignName}?`} />
            <div className="grid gap-x-14 gap-y-9 md:grid-cols-2">
              {campaign.whyDonateSections.map((section) => (
                <div key={section.title} className="border-l-[3px] border-[hsl(var(--gold))] pl-5 md:pl-6">
                  <h3 className="font-heading text-xl font-bold leading-snug text-vk-800">{section.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{section.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-11 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={scrollToDonate} className="vk-btn-gold h-[3.25rem] px-7 text-base font-bold">Offer Ekadashi seva</button>
              <Link href="/sqft-seva-campaign" className="vk-btn-outline h-auto min-h-[3.25rem] whitespace-normal px-6 py-3 text-center">
                Donate for Construction of Radha Krishna Temple
              </Link>
            </div>
          </div>
        </section>

        {/* ── Dates ── */}
        {thisYear.length > 0 && (
          <section id="ekadashi-dates" className="vk-section vk-band scroll-mt-20">
            <div className="vk-container max-w-6xl">
              <SectionHeading
                align="center"
                title={`Vaishnava Ekadashi ${year} dates and parana times`}
                subtitle="By the ISKCON Vaishnava calendar, worked out from sunrise at Visakhapatnam. Other cities and traditions can differ by a day."
              />
              <DateCards rows={thisYear} today={today} nextDate={next?.date} onDonate={scrollToDonate} />

              <p className="mt-8 text-center">
                <Link href="/vaishnav-calendar" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-vk-700 underline-offset-4 hover:underline">
                  Festivals and appearance days in the full Vaishnava calendar <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </p>
            </div>
          </section>
        )}

        {/* ── How to observe ── */}
        <section className="vk-section">
          <div className="vk-container max-w-6xl">
            <SectionHeading align="center" title="How to observe Ekadashi" />
            <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {OBSERVE_STEPS.map((step) => (
                <div key={step.title} className="border-t-2 border-[hsl(var(--gold)/0.7)] pt-6">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#2a4db0] to-[#3a62cf] text-[hsl(var(--gold))]">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-heading text-lg font-bold leading-snug text-vk-800">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Verse + significance ── */}
        <section className="vk-section vk-band">
          <div className="vk-container grid max-w-6xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <figure className="relative isolate flex flex-col justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a4db0] to-[#3a62cf] px-6 py-10 text-center text-white md:px-10">
              <Mandala className="absolute left-1/2 top-1/2 -z-10 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 opacity-60" />
              <Moon aria-hidden className="mx-auto h-8 w-8 text-[hsl(var(--gold))]" />
              <p lang="sa" className="mt-5 text-xl font-semibold leading-relaxed text-[#fff3c4] md:text-2xl md:leading-relaxed">{campaign.shloka.sanskrit}</p>
              <blockquote className="mt-5 text-[15px] leading-relaxed text-white md:text-base">&ldquo;{campaign.shloka.translation}&rdquo;</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-[hsl(var(--gold))]">{campaign.shloka.reference}</figcaption>
            </figure>
            <div>
              <h2 className="vk-h2">Significance of {campaign.campaignName}</h2>
              <dl className="mt-6 divide-y divide-vk-200">
                {campaign.significancePoints.map((point) => (
                  <div key={point.title} className="py-5 first:pt-0 last:pb-0">
                    <dt className="font-heading text-lg font-bold text-vk-800">{point.title}</dt>
                    <dd className="mt-1.5 text-[15px] leading-relaxed text-ink/75">{point.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ── FAQs: every answer stays in the HTML (the schema is added by the page) ── */}
        <section className="vk-section vk-band">
          <div className="vk-container max-w-4xl">
            <SectionHeading align="center" title="Ekadashi questions" />
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0} className="group rounded-2xl border border-vk-100 bg-white shadow-card">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4">
                    <h3 className="text-[15px] font-bold text-vk-800 md:text-base">{f.q}</h3>
                    <ChevronDown className="h-5 w-5 shrink-0 text-vk-700 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-ink/75">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Founder's words ── */}
        <FounderSection />

        {/* ── Sticky mobile donate bar ── */}
        {showSticky && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="fixed bottom-[calc(var(--bottom-nav-space)+4px+env(safe-area-inset-bottom))] left-3 right-[76px] z-40 lg:hidden"
          >
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-vk-100 bg-white/95 p-2 pl-4 shadow-lift backdrop-blur">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-muted-foreground">{selectedSeva.label}</p>
                <p className="font-heading text-base font-extrabold text-vk-700">
                  ₹{finalAmount > 0 ? finalAmount.toLocaleString("en-IN") : "0"}
                </p>
              </div>
              <button
                onClick={scrollToDonate}
                aria-label="Donate — go to the donation form"
                className="vk-btn-gold h-11 shrink-0 px-5"
              >
                Donate Now
              </button>
            </div>
          </motion.div>
        )}
      </main>
    </PageLayout>
  );
}
