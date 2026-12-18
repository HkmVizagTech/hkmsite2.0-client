"use client";

/**
 * Special Occasion Seva — celebrate a birthday, anniversary, or any special
 * day by sponsoring a seva instead of (or alongside) a conventional
 * celebration. Hero images are fully-designed banners supplied directly
 * (text/CTA baked in) — rendered at their native aspect ratio, no text
 * overlay needed. Reuses the site's real seva catalog (lib/sevaConfig) so
 * every seva picked here is backed by the same live Razorpay + DCC +
 * WhatsApp receipt pipeline as the rest of the site.
 */

import { cleanPan, isValidPan, PAN_INPUT_PROPS, PAN_MESSAGE } from "@/lib/pan";
import { cleanMobile } from "@/lib/phone";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck, Loader2, ChevronDown, Gift, Cake, Heart,
  PartyPopper, Home, Briefcase, Sparkles, UtensilsCrossed, Building2,
  FileCheck2, Clock3, User, Phone, Mail, PenLine,
} from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { sevas, getSevaHref, type Seva } from "@/lib/sevaConfig";
import { useAttribution } from "@/lib/useAttribution";
import DonorExtrasFields from "@/components/DonorExtrasFields";
import WhatsAppFloatButton from "@/components/WhatsAppFloatButton";
import { useDonorPrefill } from "@/lib/donorPrefill";
import { useRazorpayPreload } from "@/lib/useRazorpayPreload";
import { newEventId, getMetaBrowserData, trackInitiateCheckout, trackPurchase } from "@/lib/metaPixel";
import { useUpiFallback } from "@/components/UpiFallbackDialog";
import { prefillEmail } from "@/lib/razorpayPrefill";

type RazorpayConstructor = new (options: Record<string, unknown>) => { open: () => void };

const apiBase = () =>
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");

const OCCASIONS = [
  { label: "Birthday", icon: Cake },
  { label: "Anniversary", icon: Heart },
  { label: "Wedding", icon: Sparkles },
  { label: "New Job / Promotion", icon: Briefcase },
  { label: "Housewarming", icon: Home },
  { label: "Other Celebration", icon: PartyPopper },
];

const HERO_DESKTOP = "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1784005845291-1784005844212-ChatGPTImageJul142026104033AM.png";

const FAQS = [
  {
    q: "How does a Special Occasion seva work?",
    a: "Choose the seva you'd like to sponsor in honour of your birthday, anniversary, or any celebration, make your offering, and receive prasadam and a certificate acknowledging your seva — done fully online in a few minutes.",
  },
  {
    q: "Which sevas can I sponsor for my occasion?",
    a: "Any of our regular sevas — Anna Daan, Gau Seva, Gita Daan, Vastra & Alankara, Brick Seva, or Square Foot Seva for the temple's construction. Pick whichever resonates with your celebration.",
  },
  {
    q: "Is this eligible for 80G tax exemption?",
    a: "Yes. Every Special Occasion seva qualifies for tax exemption under Section 80G of the Income Tax Act — select the option during checkout and provide your PAN.",
  },
  {
    q: "Can I dedicate the seva to someone else, like a family member's birthday?",
    a: "Yes — simply note their name and the occasion in the message field, and we'll keep it on record as a seva offered in their honour.",
  },
  {
    q: "Will I get a receipt and confirmation?",
    a: "Yes. You'll receive an instant confirmation, and a receipt with your seva details once processed — sent to the email and phone number you provide.",
  },
];

// Fades content in on mount — deliberately NOT scroll-gated (no
// whileInView/useInView). A near-identical pattern on this site's
// homepage left blog cards permanently invisible because their
// IntersectionObserver trigger fired before the cards existed in the
// DOM; mount-based animation can't have that failure mode; every
// section is guaranteed to become visible shortly after the page loads.
function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? undefined : { opacity: 0, y: 16 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: Math.min(delay, 0.4) }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// A handful of drifting sparkles over the hero — the one place this page
// spends its "one bold move": a quiet celebratory shimmer, not confetti
// clutter, that reads as festive without fighting the photograph beneath it.
function HeroSparkles() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (reduce || !mounted) return null;
  const sparkles = [
    { left: "8%", top: "18%", size: 5, delay: 0 },
    { left: "14%", top: "62%", size: 3, delay: 0.8 },
    { left: "22%", top: "38%", size: 4, delay: 1.6 },
    { left: "6%", top: "78%", size: 3, delay: 2.4 },
    { left: "27%", top: "12%", size: 3, delay: 1.1 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {sparkles.map((s, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-gold"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.5], y: [0, -14, 0] }}
          transition={{ duration: 3.5, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}


// Section heading in this page's ivory / maroon / gold palette.
function SectionHeading({ eyebrow, title, subtitle }: { eyebrow?: string; title: React.ReactNode; subtitle?: React.ReactNode; align?: string }) {
  return (
    <div className="mx-auto mb-9 max-w-3xl text-center md:mb-11">
      {eyebrow && (
        <span className="mb-3 inline-block rounded-full border border-[hsl(var(--gold))]/50 bg-white/70 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--gold-deep))]">
          {eyebrow}
        </span>
      )}
      <h2 className="text-[1.7rem] font-semibold leading-tight tracking-tight text-[#2a0f0b] md:text-[2.4rem]">{title}</h2>
      <div aria-hidden className="mx-auto mt-4 flex items-center justify-center gap-2 text-[hsl(var(--gold))]">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-[hsl(var(--gold))]" />
        <span className="h-1.5 w-1.5 rotate-45 bg-[hsl(var(--gold))]" />
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-[hsl(var(--gold))]" />
      </div>
      {subtitle && <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#6b4a3a] md:text-base">{subtitle}</p>}
    </div>
  );
}

const BENEFITS = [
  { icon: UtensilsCrossed, title: "Anna Daan", text: "Feed devotees and the underprivileged with sanctified prasadam" },
  { icon: Heart, title: "Gau Seva", text: "Care for the temple's cows through fodder, shelter, and medicine" },
  { icon: Building2, title: "Temple Rising", text: "Become part of the Hare Krishna Vaikuntham Temple, brick by brick" },
];

const TRUST_BADGES = [
  { icon: FileCheck2, label: "80G Tax Exemption" },
  { icon: UtensilsCrossed, label: "Mahaprasadam Sent" },
  { icon: Clock3, label: "Instant Confirmation" },
  { icon: ShieldCheck, label: "Secure Razorpay Checkout" },
];

export default function SpecialOccasionClient() {
  const reduce = useReducedMotion();
  const attribution = useAttribution("/special-occasion");
  const razorpayReady = useRazorpayPreload();
  const { offerUpi, upiFallbackDialog } = useUpiFallback();

  const [occasion, setOccasion] = useState<string>("Birthday");
  const [selectedSeva, setSelectedSeva] = useState<Seva>(sevas[2]); // Anna Daan Seva default
  const [amount, setAmount] = useState<number>(sevas[2].tiers[1].amount);
  const [useCustom, setUseCustom] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [form, setForm] = useState({ name: "", email: "", mobile: "" });
  const [want80G, setWant80G] = useState(false);
  const [panNumber, setPanNumber] = useState("");

  // Donor pre-fill: logged-in profile auto-fills name/email/mobile; a
  // returning donor's phone lookup fills the same fields after they type
  // their 10-digit number. PAN is filled only when 80G is selected.
  const { lookupHint, prefill } = useDonorPrefill({
    form,
    setForm,
  });
  const [dedication, setDedication] = useState("");
  const [sevakName, setSevakName] = useState("");
  const [dob, setDob] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Shareable greeting link, e.g. /special-occasion?occasion=birthday&name=Ravi
  // Read on the client (not useSearchParams) so the page stays statically rendered.
  const [guest, setGuest] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const n = (q.get("name") || "").replace(/[<>]/g, "").trim().slice(0, 40);
    if (n) {
      setGuest(n);
      setForm((f) => (f.name ? f : { ...f, name: n }));
    }
    const key = (q.get("occasion") || "").toLowerCase();
    const map: Record<string, string> = {
      birthday: "Birthday", anniversary: "Anniversary", wedding: "Wedding",
      job: "New Job / Promotion", housewarming: "Housewarming", other: "Other Celebration",
    };
    if (map[key]) setOccasion(map[key]);
  }, []);

  const finalAmount = useCustom ? Number(customAmount) || 0 : amount;

  const scrollToForm = () => {
    document.getElementById("occasion-form")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  const pickSeva = (seva: Seva) => {
    setSelectedSeva(seva);
    setUseCustom(false);
    setAmount(seva.tiers[1]?.amount || seva.tiers[0].amount);
    scrollToForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (finalAmount < 100) {
      setStatus({ type: "error", message: "Minimum contribution is ₹100." });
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
    if (want80G && !isValidPan(panNumber)) {
      setStatus({ type: "error", message: panNumber.trim() ? PAN_MESSAGE : "PAN number is required for an 80G receipt." });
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
          account: selectedSeva.account,
          sourcePage: "/special-occasion",
          // Page hero banner — used as the header image of the pending-payment WhatsApp reminder.
          bannerImage: HERO_DESKTOP,
          sevaName: selectedSeva.title,
          message: `Special Occasion: ${occasion}${dedication ? ` — ${dedication}` : ""}`,
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          mobile: form.mobile.trim(),
          amount: finalAmount,
          certificate: want80G,
          panNumber: want80G ? cleanPan(panNumber) : undefined,
          sevakName: sevakName.trim() || undefined,
          dob: dob || undefined,
          utm: attribution.payload().utm,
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
        offerUpi({ donationId: order.donationId, orderId: order.orderId, amount: finalAmount, campaign: `Special Occasion — ${selectedSeva.title}`, donorName: form.name });
        return;
      }

      new win.Razorpay({
        key: order.key,
        amount: Math.round(finalAmount * 100),
        currency: "INR",
        name: "Hare Krishna Movement Vizag",
        description: `Special Occasion Seva — ${selectedSeva.title}`,
        order_id: order.orderId,
        prefill: { name: form.name, email: prefillEmail(form.email), contact: form.mobile },
        notes: { sourcePage: "/special-occasion", sevaName: selectedSeva.title, occasion },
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
            trackPurchase({ value: finalAmount, eventId: metaEventId, content_name: selectedSeva.title });
            window.location.assign(`/payment/thank-you?type=seva&seva=${encodeURIComponent(selectedSeva.title)}&amount=${finalAmount}&source=${encodeURIComponent(`the ${occasion.toLowerCase()} celebration seva programme`)}`);
          } catch (err) {
            setStatus({ type: "error", message: err instanceof Error ? err.message : "Payment verification failed." });
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            offerUpi({ donationId: order.donationId, orderId: order.orderId, amount: finalAmount, campaign: `Special Occasion — ${selectedSeva.title}`, donorName: form.name });
          },
        },
        theme: { color: "#D69E2E" },
      }).open();
    } catch (err) {
      setStatus({ type: "error", message: err instanceof Error ? err.message : "Something went wrong." });
      setSubmitting(false);
    }
  };

  const greeting =
    occasion === "Birthday" ? "Happy Birthday"
    : occasion === "Anniversary" ? "Happy Anniversary"
    : occasion === "Wedding" ? "Happy Wedding Day"
    : "Your Special Day";

    return (
    <PageLayout>
      {upiFallbackDialog}
      <WhatsAppFloatButton />
      <main className="bg-[#fbf6ec] pt-[var(--header-h)] dark:bg-background">
        {/* ---------- Hero ---------- */}
        <section className="relative isolate overflow-hidden bg-[#150907] text-white">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_30%,rgba(214,158,46,0.20),transparent_55%),radial-gradient(ellipse_at_85%_70%,rgba(160,50,30,0.35),transparent_55%)]" />
          <HeroSparkles />
          <div className="mx-auto grid max-w-[1240px] items-center gap-2 px-5 pt-10 md:grid-cols-[1.1fr_1fr] md:gap-8 md:px-8 md:pt-0">
            <div className="relative z-[2] text-center md:py-16 md:text-left">
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--gold))]/40 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--gold))]">
                  <Sparkles className="h-3.5 w-3.5" /> Special Occasion Seva
                </span>
              </Reveal>
              <Reveal delay={0.08}>
                <h1 className="mt-5 text-[2.35rem] font-semibold leading-[1.08] tracking-tight text-white md:text-[3.4rem]">
                  {greeting}
                  {guest && (
                    <span className="mt-1 block bg-gradient-to-r from-[#f7d774] via-[#f1b72f] to-[#e0832a] bg-clip-text text-transparent">
                      {guest}
                    </span>
                  )}
                  {!guest && (
                    <span className="mt-1 block bg-gradient-to-r from-[#f7d774] via-[#f1b72f] to-[#e0832a] bg-clip-text text-transparent">
                      with Sri Sri Radha Madan Mohan
                    </span>
                  )}
                </h1>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-white/75 md:mx-0 md:text-[17px]">
                  Contribute for different sevas and receive blessings from Sri Sri Radha Madan Mohan on your Special Occasion.
                </p>
              </Reveal>
              <Reveal delay={0.24}>
                <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
                  <button
                    onClick={scrollToForm}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f7d774] via-[#f1b72f] to-[#e8962a] px-8 text-[15px] font-bold text-[#2a0f0b] shadow-[0_10px_30px_-8px_rgba(241,183,47,0.6)] transition-transform hover:-translate-y-0.5"
                  >
                    <Heart className="h-4 w-4 fill-current" /> Sponsor Now
                  </button>
                </div>
              </Reveal>
              <Reveal delay={0.32}>
                <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-start">
                  {TRUST_BADGES.map((b) => (
                    <li key={b.label} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/70">
                      <b.icon className="h-3.5 w-3.5 text-[hsl(var(--gold))]" />
                      {b.label}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="relative mx-auto mt-6 flex w-full max-w-[420px] items-end justify-center pb-10 md:mt-0 md:max-w-[500px] md:py-14">
              {/* glow + concentric rings behind the arch */}
              <div aria-hidden className="absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(241,183,47,0.32),transparent_62%)]" />
              <div aria-hidden className="absolute left-1/2 top-[46%] h-[108%] w-[108%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[hsl(var(--gold))]/25" />
              <div aria-hidden className="absolute left-1/2 top-[46%] h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[hsl(var(--gold))]/30" />
              {/* arch frame */}
              <div className="relative w-[82%] rounded-t-[999px] rounded-b-[28px] bg-gradient-to-b from-[#f7d774] via-[#c98a1c] to-[#f1b72f] p-[3px] shadow-[0_30px_80px_-20px_rgba(241,183,47,0.45)]">
                <div className="relative aspect-[941/1032] w-full overflow-hidden rounded-t-[999px] rounded-b-[25px] bg-[#150907]">
                  <Image src="/special-occasion/deity.webp" alt="Sri Sri Radha Madan Mohan" fill priority quality={90} sizes="(min-width: 768px) 420px, 80vw" className="object-cover" />
                  <div aria-hidden className="absolute inset-0 shadow-[inset_0_0_60px_rgba(21,9,7,0.55)]" />
                </div>
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[hsl(var(--gold))]/60 bg-[#150907] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--gold))]">
                  Sri Sri Radha Madan Mohan
                </span>
              </div>
            </div>
          </div>
          <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-[hsl(var(--gold))]/60 to-transparent" />
        </section>

        {/* ---------- Verse ---------- */}
        <section className="px-5 py-12 md:py-16">
          <Reveal className="mx-auto max-w-3xl text-center">
            <div aria-hidden className="mx-auto mb-6 flex items-center justify-center gap-3 text-[hsl(var(--gold-deep))]">
              <span className="h-px w-14 bg-gradient-to-r from-transparent to-[hsl(var(--gold))]" />
              <Sparkles className="h-4 w-4" />
              <span className="h-px w-14 bg-gradient-to-l from-transparent to-[hsl(var(--gold))]" />
            </div>
            <p className="font-serif-display text-xl italic leading-relaxed text-[#3a1a12] md:text-[28px] md:leading-[1.5]">
              patraṁ puṣpaṁ phalaṁ toyaṁ<br />yo me bhaktyā prayacchati
            </p>
            <p className="mx-auto mt-4 max-w-xl text-[14px] leading-relaxed text-[#6b4a3a] md:text-[15px]">
              &ldquo;If one offers Me with love and devotion a leaf, a flower, fruit or water, I will accept it.&rdquo;
            </p>
            <span className="mt-4 inline-block rounded-full border border-[hsl(var(--gold))]/50 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--gold-deep))]">
              Bhagavad Gita 9.26
            </span>
          </Reveal>
        </section>

        {/* ---------- Occasion picker ---------- */}
        <section className="px-5 pb-12 md:pb-16">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionHeading align="center" eyebrow="Step One" title="What Are You Celebrating?" />
            </Reveal>
            <div className="flex flex-wrap justify-center gap-2.5 md:gap-3">
              {OCCASIONS.map((o, i) => {
                const active = occasion === o.label;
                return (
                  <Reveal key={o.label} delay={i * 0.05}>
                    <button
                      onClick={() => setOccasion(o.label)}
                      aria-pressed={active}
                      className={`inline-flex min-h-[48px] items-center gap-2.5 rounded-full border px-5 text-[14px] font-semibold transition-all ${
                        active
                          ? "border-[#2a0f0b] bg-[#2a0f0b] text-[hsl(var(--gold))] shadow-[0_10px_24px_-12px_rgba(42,15,11,0.7)]"
                          : "border-[#e4d3a8] bg-white text-[#4a2a1c] hover:-translate-y-0.5 hover:border-[hsl(var(--gold))]"
                      }`}
                    >
                      <o.icon className="h-[18px] w-[18px]" />
                      {o.label}
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Why celebrate with seva ---------- */}
        <section className="bg-white/70 px-5 py-14 md:py-20">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <SectionHeading
                align="center"
                eyebrow="A Different Kind of Celebration"
                title="Mark Your Special Day with an Offering to the Lord"
                subtitle="A birthday, anniversary, or milestone is a moment of gratitude. Instead of — or alongside — the usual celebration, sponsor a seva at the Hare Krishna Vaikuntham Temple in that spirit of thanksgiving."
              />
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-3 md:gap-6">
              {BENEFITS.map((b, i) => (
                <Reveal key={b.title} delay={i * 0.1}>
                  <div className="h-full rounded-3xl border border-[#ecdfbd] bg-[#fffdf8] p-6 text-center shadow-[0_18px_40px_-30px_rgba(120,70,20,0.45)] md:p-7">
                    <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#2a0f0b] text-[hsl(var(--gold))]">
                      <b.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mb-1.5 text-base font-bold text-[#2a0f0b]">{b.title}</h3>
                    <p className="text-[13px] leading-relaxed text-[#6b4a3a]">{b.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.2}>
              <p className="mx-auto mt-9 max-w-2xl text-center text-[15px] leading-relaxed text-[#6b4a3a] md:text-base">
                Every Special Occasion seva comes with mahaprasadam, an 80G tax-exemption receipt, and the
                quiet satisfaction that your celebration became someone else&apos;s blessing too.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ---------- Seva cards ---------- */}
        <section className="px-5 py-14 md:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <SectionHeading align="center" eyebrow="Step Two" title="Choose a Seva for Your Occasion" />
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {sevas.map((seva, i) => {
                const active = selectedSeva.slug === seva.slug;
                return (
                  <Reveal key={seva.slug} delay={Math.min(i * 0.07, 0.35)}>
                    <div
                      className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-[#fffdf8] shadow-[0_18px_40px_-30px_rgba(120,70,20,0.5)] transition-all [@media(hover:hover)]:hover:-translate-y-1 ${
                        active ? "border-[hsl(var(--gold))] ring-2 ring-[hsl(var(--gold))]/30" : "border-[#ecdfbd]"
                      }`}
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <Image src={seva.image} alt={seva.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
                        {active && (
                          <span className="absolute right-3 top-3 z-[2] flex h-8 w-8 items-center justify-center rounded-full bg-[#2a0f0b] text-sm font-bold text-[hsl(var(--gold))] shadow ring-2 ring-white">✓</span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="mb-1 text-lg font-bold text-[#2a0f0b]">{seva.title}</h3>
                        <p className="mb-4 flex-1 text-[13px] leading-relaxed text-[#6b4a3a]">{seva.tagline}</p>
                        <button
                          onClick={() => pickSeva(seva)}
                          className={`h-11 w-full rounded-full text-[14px] font-bold transition-colors ${
                            active
                              ? "bg-[#2a0f0b] text-[hsl(var(--gold))]"
                              : "border border-[#d9c18a] text-[#4a1d12] hover:bg-[#f6ecd4]"
                          }`}
                        >
                          {active ? "Selected — Continue ↓" : `Sponsor for ${occasion}`}
                        </button>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Donation form ---------- */}
        <section id="occasion-form" className="scroll-mt-[var(--header-h)] bg-white/70 px-5 py-14 md:py-20">
          <div className="mx-auto max-w-2xl">
            <Reveal>
              <SectionHeading
                align="center"
                eyebrow="Step Three"
                title="Complete Your Offering"
                subtitle={<>{selectedSeva.title} · for your {occasion.toLowerCase()}</>}
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-[28px] border border-[#e4d3a8] bg-[#fffdf8] shadow-[0_30px_70px_-40px_rgba(60,25,10,0.55)]">
                <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-gradient-to-br from-[#1f0d09] via-[#34150e] to-[#4a1d12] px-5 py-5 text-white sm:px-7">
                  <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[hsl(var(--gold))]/15 blur-2xl" />
                  <div className="relative min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--gold))]">Special Occasion Seva</p>
                    <p className="text-lg font-bold text-white">{selectedSeva.icon} {selectedSeva.title}</p>
                    <p className="mt-0.5 text-xs text-white/70">{selectedSeva.tagline}</p>
                  </div>
                  <p className="relative shrink-0 font-heading text-2xl font-extrabold text-[hsl(var(--gold))] sm:text-3xl">
                    ₹{finalAmount > 0 ? finalAmount.toLocaleString("en-IN") : "—"}
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
                  <div>
                    <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[hsl(var(--gold-deep))]">Choose a seva</p>
                    <div className="flex flex-wrap gap-2">
                      {sevas.map((seva) => (
                        <button
                          type="button"
                          key={seva.slug}
                          onClick={() => pickSeva(seva)}
                          className={`min-h-[44px] rounded-full border px-4 py-2 text-[13px] font-semibold transition-all ${
                            selectedSeva.slug === seva.slug
                              ? "border-[#2a0f0b] bg-[#2a0f0b] text-[hsl(var(--gold))]"
                              : "border-[#e4d3a8] bg-white text-[#4a2a1c] hover:border-[hsl(var(--gold))]"
                          }`}
                        >
                          {seva.icon} {seva.shortTitle}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[hsl(var(--gold-deep))]">Choose an amount</p>
                    <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {selectedSeva.tiers.map((tier) => (
                        <button
                          type="button"
                          key={tier.label}
                          onClick={() => { setUseCustom(false); setAmount(tier.amount); }}
                          className={`min-h-[56px] rounded-2xl border px-3 py-2.5 text-left transition-all ${
                            !useCustom && amount === tier.amount
                              ? "border-[hsl(var(--gold))] bg-[#fff6dc] ring-2 ring-[hsl(var(--gold))]/30"
                              : "border-[#e4d3a8] bg-white hover:border-[hsl(var(--gold))]"
                          }`}
                        >
                          <span className="block text-base font-extrabold text-[#2a0f0b]">₹{tier.amount.toLocaleString("en-IN")}</span>
                          <span className="mt-0.5 block text-[11px] text-[#6b4a3a]">{tier.label.split("/")[1]?.trim() || tier.label}</span>
                        </button>
                      ))}
                    </div>

                    <div
                      className={`flex h-12 items-center gap-2 rounded-2xl border px-4 transition-colors ${
                        useCustom
                          ? "border-[hsl(var(--gold))] bg-[#fff6dc] ring-2 ring-[hsl(var(--gold))]/30"
                          : "border-dashed border-[#d9c18a] bg-white focus-within:border-[hsl(var(--gold))]"
                      }`}
                    >
                      <label htmlFor="custom-amt" className="whitespace-nowrap text-sm font-semibold text-[#4a1d12]">Other amount ₹:</label>
                      <input
                        id="custom-amt"
                        type="number"
                        min={100}
                        placeholder="100+"
                        value={customAmount}
                        onFocus={() => setUseCustom(true)}
                        onChange={(e) => { setUseCustom(true); setCustomAmount(e.target.value); }}
                        className="h-full w-full min-w-0 bg-transparent text-[15px] font-semibold outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[hsl(var(--gold-deep))]">Your Details</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="so-name" className="mb-1.5 block text-[13px] font-semibold text-[#4a2a1c]">Full name <span className="text-red-600">*</span></label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--gold-deep))]" />
                          <input id="so-name" type="text" required placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="vk-input pl-10" />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="so-mobile" className="mb-1.5 block text-[13px] font-semibold text-[#4a2a1c]">Mobile number <span className="text-red-600">*</span></label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--gold-deep))]" />
                          <input id="so-mobile" type="tel" required inputMode="numeric" placeholder="Mobile number *" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: cleanMobile(e.target.value) })} className="vk-input pl-10" />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="so-email" className="mb-1.5 block text-[13px] font-semibold text-[#4a2a1c]">Email address <span className="font-normal text-[#8a6a58]">(optional)</span></label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--gold-deep))]" />
                          <input id="so-email" type="email" placeholder="Email address (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="vk-input pl-10" />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="so-dedication" className="mb-1.5 block text-[13px] font-semibold text-[#4a2a1c]">Dedicate to / occasion note <span className="font-normal text-[#8a6a58]">(optional)</span></label>
                        <div className="relative">
                          <PenLine className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--gold-deep))]" />
                          <input id="so-dedication" type="text" placeholder="Dedicate to / occasion note (optional)" value={dedication} onChange={(e) => setDedication(e.target.value)} className="vk-input pl-10" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {lookupHint}

                  <div className="rounded-2xl border border-[#ecdfbd] bg-[#fbf3de]/60 px-3.5 py-3">
                    <DonorExtrasFields
                      sevakName={sevakName}
                      dob={dob}
                      onSevakNameChange={setSevakName}
                      onDobChange={setDob}
                      collapsible
                    />
                  </div>

                  <div className="space-y-3 rounded-2xl border border-[#ecdfbd] bg-[#fbf3de]/60 px-3.5 py-3">
                    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] font-medium text-[#3a1a12]">
                      <input type="checkbox" checked={want80G} onChange={(e) => {
                        const next = e.target.checked;
                        setWant80G(next);
                        if (next && !panNumber.trim() && prefill?.panNumber) setPanNumber(prefill.panNumber.trim());
                      }} className="mt-0.5 h-4 w-4 shrink-0 accent-[#2a0f0b]" />
                      I need an 80G tax exemption receipt
                    </label>
                    {want80G && (
                      <div>
                        <label htmlFor="so-pan" className="mb-1.5 block text-[13px] font-semibold text-[#4a2a1c]">PAN number <span className="text-red-600">*</span></label>
                        <input id="so-pan" type="text" placeholder="PAN number *" value={panNumber} {...PAN_INPUT_PROPS} onChange={(e) => setPanNumber(cleanPan(e.target.value))} className="vk-input uppercase" />
                      </div>
                    )}
                  </div>

                  {status && (
                    <p className={`rounded-xl px-3.5 py-2.5 text-[13px] font-medium ${status.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
                      {status.message}
                    </p>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 whitespace-normal rounded-full bg-gradient-to-r from-[#f7d774] via-[#f1b72f] to-[#e8962a] px-6 py-3 text-center text-[15px] font-bold leading-snug text-[#2a0f0b] shadow-[0_12px_30px_-10px_rgba(241,183,47,0.7)] transition-transform hover:-translate-y-0.5 disabled:opacity-70"
                    >
                      {submitting ? (<><Loader2 className="h-5 w-5 animate-spin" /> Processing…</>) : (<><Heart className="h-4 w-4 shrink-0 fill-current" /> Offer ₹{finalAmount > 0 ? finalAmount.toLocaleString("en-IN") : "—"} for your {occasion}</>)}
                    </button>
                    <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#8a6a58]">
                      <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-[hsl(var(--gold-deep))]" /> Secure payment via Razorpay</span>
                      <span aria-hidden>·</span>
                      <span className="inline-flex items-center gap-1"><FileCheck2 className="h-3.5 w-3.5 text-[hsl(var(--gold-deep))]" /> 80G receipt available</span>
                    </p>
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="px-5 py-14 md:py-20">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <SectionHeading align="center" eyebrow="FAQ" title="Frequently Asked Questions" />
            </Reveal>
            <div className="space-y-3">
              {FAQS.map((f, i) => {
                const isOpen = openFaq === i;
                return (
                  <Reveal key={f.q} delay={Math.min(i * 0.05, 0.3)}>
                    <div
                      className={`overflow-hidden rounded-2xl border bg-[#fffdf8] transition-shadow ${
                        isOpen ? "border-[hsl(var(--gold))]/60 shadow-[0_18px_40px_-30px_rgba(120,70,20,0.5)]" : "border-[#ecdfbd]"
                      }`}
                    >
                      <h3>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(openFaq === i ? null : i)}
                          aria-expanded={isOpen}
                          aria-controls={`so-faq-${i}`}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#2a0f0b]"
                        >
                          <span>{f.q}</span>
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all ${
                              isOpen ? "rotate-180 bg-[#2a0f0b] text-[hsl(var(--gold))]" : "bg-[#f3e6c4] text-[#4a1d12]"
                            }`}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </span>
                        </button>
                      </h3>
                      <div
                        id={`so-faq-${i}`}
                        role="region"
                        className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-5 pb-5 text-sm leading-relaxed text-[#6b4a3a]">{f.a}</p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Cross-promo: Square Foot Seva ---------- */}
        <section className="px-5 pb-16">
          <div className="mx-auto max-w-6xl">
            <Reveal className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1f0d09] via-[#34150e] to-[#4a1d12] px-5 py-12 text-center md:px-10 md:py-16">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[hsl(var(--gold))]/10" />
              <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[hsl(var(--gold))]/10 blur-2xl" />
              <div className="relative mx-auto max-w-2xl">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-[hsl(var(--gold))]">
                  <Gift className="h-6 w-6" />
                </span>
                <h2 className="mb-4 text-2xl font-semibold leading-tight text-white md:text-4xl">
                  Make your celebration part of something permanent
                </h2>
                <p className="mb-6 text-[15px] text-white/75 md:text-base">
                  Sponsor a Square Foot of the Hare Krishna Vaikuntham Temple&apos;s foundation in honour of your special day.
                </p>
                <Link
                  href={getSevaHref(sevas[0])}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#f7d774] via-[#f1b72f] to-[#e8962a] px-8 text-[15px] font-bold text-[#2a0f0b]"
                >
                  Explore Square Foot Seva
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
    </PageLayout>
  );
}
