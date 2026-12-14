"use client";

import { isValidPan, PAN_MESSAGE } from "@/lib/pan";
import { useState, useEffect } from "react";
import { useAttribution } from "@/lib/useAttribution";
import { useRouter } from "next/navigation";
import SearchParamsWatcher from "@/components/SearchParamsWatcher";
import PageLayout from "@/components/PageLayout";
import { SEVA_WHATSAPP_NUMBER } from "@/components/WhatsAppFloatButton";
import { useRazorpayPreload } from "@/lib/useRazorpayPreload";
import { useScrollToDonate } from "@/lib/useScrollToDonate";
import { newEventId, getMetaBrowserData, trackPurchase } from "@/lib/metaPixel";
import HeroSection from "@/components/sqft-campaign/HeroSection";
import DonationFormSection from "@/components/sqft-campaign/DonationFormSection";
import DonorPrivilegesSection from "@/components/sqft-campaign/DonorPrivilegesSection";
import FiveLakhSevaSection from "@/components/sqft-campaign/FiveLakhSevaSection";
import GoldenBrickSection from "@/components/sqft-campaign/GoldenBrickSection";
import TestimonialsSection from "@/components/sqft-campaign/TestimonialsSection";
import AboutSection from "@/components/sqft-campaign/AboutSection";
import ImportanceSection from "@/components/sqft-campaign/ImportanceSection";
import ConstructionStatusSection from "@/components/sqft-campaign/ConstructionStatusSection";
import TempleFeaturesSection from "@/components/sqft-campaign/TempleFeaturesSection";
import GallerySection from "@/components/sqft-campaign/GallerySection";
import FounderSection from "@/components/sqft-campaign/FounderSection";
import FaqSection from "@/components/sqft-campaign/FaqSection";
import DonorWallSection from "@/components/sqft-campaign/DonorWallSection";
import FundraisingCtaSection from "@/components/sqft-campaign/FundraisingCtaSection";
import StickyMobileBar from "@/components/sqft-campaign/StickyMobileBar";
import { BrickWallBuilder, BrickJourney } from "@/components/sqft-campaign/BrickSpecial";
import { BrickIntro, BrickBenefits, BrickWallOfNames, BrickFinalCta } from "@/components/sqft-campaign/BrickPage";
import { SqftIntro, SqftFloorBuilder, SqftJourney, SqftFinalCta } from "@/components/sqft-campaign/SqftSpecial";
import CampaignerCard from "@/components/sqft-campaign/CampaignerCard";
import { getCampaignConfig, type CampaignConfig, type CampaignerData, type DonorEntry } from "@/lib/campaignConfig";
import { useUpiFallback } from "@/components/UpiFallbackDialog";
import { prefillEmail } from "@/lib/razorpayPrefill";

type RazorpayConstructor = new (options: Record<string, unknown>) => { open: () => void };

// Maha Prasadam & 80G tax-exemption options unlock once the amount crosses this.
const ADDONS_MIN_AMOUNT = 999;

const apiBase = () =>
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");

/* ------------------------------------------------------------------ */
/* Shared data (same for both campaigns)                               */
/* ------------------------------------------------------------------ */

const FAQS = (config: CampaignConfig) => [
  {
    q: `What is ${config.pageTitle}?`,
    a: `${config.pageTitle} invites you to sponsor one or more ${config.unitNamePlural} of the Hare Krishna Vaikuntham Temple's construction at ₹${config.pricePerUnit.toLocaleString("en-IN")} per ${config.unitName}. Every ${config.unitName} you sponsor becomes a permanent part of the Lord's abode.`,
  },
  {
    q: "How will my donation be utilised?",
    a: "Your donation directly funds temple construction — materials like cement, steel and stone, and the services of architects, engineers, craftsmen and artisans building the Hare Krishna Vaikuntham Temple in Visakhapatnam.",
  },
  {
    q: "Is my donation eligible for 80G tax exemption?",
    a: "Yes. Donations to Hare Krishna Movement qualify for tax exemption under Section 80G of the Income Tax Act. Select the '80G receipt' option during checkout and provide your PAN.",
  },
  {
    q: "Will I receive a receipt?",
    a: "Yes. An email receipt is sent automatically the moment your payment is confirmed. Your 80G certificate follows separately once your PAN is verified.",
  },
  {
    q: "When will I receive prasadam?",
    a: "Donors within India can expect to receive prasadam within a month of their donation. Our team will reach out for your address details.",
  },
  {
    q: `What is the minimum amount I can donate?`,
    a: `While one ${config.unitName} is ₹${config.pricePerUnit.toLocaleString("en-IN")}, contributions of any amount from ₹${config.minCustomAmount} are gratefully accepted — every rupee is laid into the Lord's home with devotion.`,
  },
  {
    q: "Is it safe to donate online here?",
    a: "Yes. All payments are processed through Razorpay, a PCI-DSS-compliant payment gateway. We never see or store your card details. You may also donate via direct bank transfer using the details on this page.",
  },
  {
    q: "Who is the inspiration behind this project?",
    a: "Srila Prabhupada, Founder-Acharya of the worldwide Hare Krishna Movement, whose vision of grand temples for Sri Krishna inspires devotees to build magnificent centres of devotion, culture and compassion.",
  },
];

/* ------------------------------------------------------------------ */

interface CampaignStats {
  pricePerSqft: number;
  goalSqft: number;
  sqftRaised: number;
  totalAmount: number;
  donorCount: number;
  percent: number;
  latest: DonorEntry[];
  largest: DonorEntry[];
}

export default function SqftCampaignClient({
  campaigner,
  campaignType = "SQFT",
}: {
  campaigner?: CampaignerData;
  campaignType?: "SQFT" | "BRICK";
}) {
  const config = getCampaignConfig(campaignType);
  const router = useRouter();
  const [searchParams, setSearchParams] = useState<URLSearchParams>(() => new URLSearchParams());
  const attribution = useAttribution(
    campaigner
      ? `/sqft-seva-campaign/c/${campaigner.slug}`
      : `/${campaignType === "BRICK" ? "brickseva" : "sqft-seva-campaign"}`
  );
  const razorpayReady = useRazorpayPreload();
  const { offerUpi, upiFallbackDialog } = useUpiFallback();
  useScrollToDonate();
  const [copiedShare, setCopiedShare] = useState(false);
  const [stats, setStats] = useState<CampaignStats | null>(null);
  const [wallTab, setWallTab] = useState<"latest" | "largest">("latest");

  // Which tier the form is currently offering. "golden" only exists on
  // campaigns that define config.goldenTier (Brick Seva today), and it changes
  // the unit price, the presets, and the seva the donation is recorded under.
  const [tier, setTier] = useState<"standard" | "golden">("standard");
  const goldenTier = config.goldenTier;
  const isGolden = tier === "golden" && Boolean(goldenTier);

  const [sqftCount, setSqftCount] = useState(1);
  const [useCustom, setUseCustom] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    panNumber: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    sevakName: "",
    dob: "",
    // Why the seva is being offered (birthday, wedding anniversary, death
    // anniversary, other) and, for "other", what the donor typed. `dob` holds the
    // date for whichever occasion is picked.
    dedicationOccasion: "",
    dedicationNote: "",
    gotram: "",
    // Brick Seva with several bricks: one name on all of them, or a name for each.
    sameName: true,
    brickNames: [] as string[],
  });
  const [want80G, setWant80G] = useState(false);
  const [monthly, setMonthly] = useState(false);
  const [wantsMahaPrasadam, setWantsMahaPrasadam] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const amountParam = searchParams.get("amount");
    if (amountParam) {
      const amt = Number(amountParam);
      if (amt > 0 && amt % config.pricePerUnit === 0) {
        setSqftCount(amt / config.pricePerUnit);
      } else if (amt > 0) {
        setUseCustom(true);
        setCustomAmount(String(amt));
      }
      setTimeout(() => {
        document.getElementById("donate")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 500);
    }
  }, [searchParams, config.pricePerUnit]);

  useEffect(() => {
    const form = document.getElementById("donate");
    if (!form) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowSticky(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  // Everything downstream — presets, the amount strip, the unit labels, the
  // donor wall maths — reads from these, so switching tier switches the whole
  // form with one piece of state.
  const price = isGolden && goldenTier ? goldenTier.price : config.pricePerUnit;
  const unitName = isGolden && goldenTier ? goldenTier.unitName : config.unitName;
  const unitNamePlural = isGolden && goldenTier ? goldenTier.unitNamePlural : config.unitNamePlural;
  const sevaName = isGolden && goldenTier ? goldenTier.sevaName : config.pageTitle;
  const orderType = isGolden && goldenTier ? goldenTier.orderType : config.orderType;

  const finalAmount = useCustom ? Number(customAmount) || 0 : sqftCount * price;
  const addonsEligible = finalAmount > ADDONS_MIN_AMOUNT;

  useEffect(() => {
    if (!addonsEligible && wantsMahaPrasadam) setWantsMahaPrasadam(false);
  }, [addonsEligible, wantsMahaPrasadam]);
  useEffect(() => {
    if (!addonsEligible && want80G) setWant80G(false);
  }, [addonsEligible, want80G]);
  const campaignerSqftRaised = campaigner ? Math.floor(campaigner.raisedAmount / price) : 0;

  const BANK_DETAILS = {
    beneficiaryName: "HARE KRISHNA MOVEMENT INDIA",
    bankName: "IDFC FIRST BANK LTD",
    accountNumber: "10091415313",
    ifsc: "IDFB0080412",
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${apiBase()}${config.statsApiEndpoint}`, { cache: "no-store" });
        if (res.ok) setStats(await res.json());
      } catch {}
    })();
  }, [config.statsApiEndpoint]);

  const handleCopy = (field: string, value: string) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const scrollToDonate = () => {
    document.getElementById("donate")?.scrollIntoView({ behavior: "smooth" });
  };

  // "Build your wall" (Brick Seva): hand the chosen quantity to the form.
  const sponsorBricks = (n: number, engraveName: string) => {
    if (engraveName) setForm((f) => ({ ...f, sevakName: engraveName }));
    setTier("standard");
    setUseCustom(false);
    setCustomAmount("");
    setSqftCount(n);
    scrollToDonate();
  };

  const scrollToDonateWith5Lakh = () => {
    setUseCustom(true);
    setCustomAmount("500000");
    setSqftCount(0);
    scrollToDonate();
  };

  // Golden Brick CTA — switch the form into the golden tier, start at one
  // brick, and bring the donor to it.
  const offerGoldenBrick = () => {
    setTier("golden");
    setUseCustom(false);
    setCustomAmount("");
    setSqftCount(1);
    scrollToDonate();
  };

  // Guards the tier switch inside the form: quantity is reset so a stale
  // "108 bricks" can never carry over into the ₹11,000 tier as ₹11.8 lakh.
  const changeTier = (next: "standard" | "golden") => {
    if (next === tier) return;
    setTier(next);
    setUseCustom(false);
    setCustomAmount("");
    setSqftCount(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (finalAmount < config.minCustomAmount) {
      setStatus({ type: "error", message: `Minimum donation is ₹${config.minCustomAmount}.` });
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
    if (
      wantsMahaPrasadam &&
      (!form.addressLine.trim() ||
        !form.city.trim() ||
        !form.state.trim() ||
        !/^\d{6}$/.test(form.pincode.trim()))
    ) {
      setStatus({
        type: "error",
        message:
          "Please complete the delivery address (door no./area, city, state and a valid 6-digit PIN code) for Maha Prasadam.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const metaEventId = newEventId();
      const metaBrowser = getMetaBrowserData();
      const sourcePage = campaigner ? `/sqft-seva-campaign/c/${campaigner.slug}` : `/${campaignType === "BRICK" ? "brickseva" : "sqft-seva-campaign"}`;
      const units = price > 0 ? Math.floor(finalAmount / price) : 0;
      const unitLabel = `${units} ${units === 1 ? unitName : unitNamePlural}`;

      const baseBody = {
        account: "default",
        sourcePage,
        // Page hero banner — used as the header image of the pending-payment WhatsApp reminder.
        bannerImage: config.bannerImage || config.heroImage,
        utm: attribution.payload().utm,
        // Tier-aware: a golden offering is recorded as its own seva
        // ("Golden Brick Seva" / GOLDEN_BRICK) so receipts, reports and the
        // admin donations list can tell the two tiers apart. The name keeps
        // the word "brick" so the DCC sync still maps it to MNSO-B.
        type: orderType,
        sevaName,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile.trim(),
        amount: finalAmount,
        // Several bricks with a name each go out as one list: "Ramesh; Lakshmi; Suresh".
        sevakName:
          campaignType === "BRICK" && units > 1 && !form.sameName
            ? form.brickNames.map((n) => n.trim()).filter(Boolean).join("; ").slice(0, 2000) || undefined
            : form.sevakName.trim() || undefined,
        // `dob` stays a real date of birth only (DRM reads it as the donor's birthday);
        // the date for any other occasion travels as dedicationDate.
        dob: form.dedicationOccasion === "birthday" ? form.dob || undefined : undefined,
        dedicationOccasion: form.dedicationOccasion || undefined,
        dedicationNote: form.dedicationOccasion === "other" ? form.dedicationNote.trim() || undefined : undefined,
        dedicationDate: form.dedicationOccasion ? form.dob || undefined : undefined,
        // Optional, and only collected above ₹1,000 (the field is hidden below that).
        gotram: campaignType === "BRICK" && finalAmount > 1000 ? form.gotram.trim() || undefined : undefined,
        certificate: want80G,
        panNumber: want80G ? form.panNumber.trim() : undefined,
        campaignerSlug: campaigner?.slug || undefined,
        metaEventId,
        metaFbp: metaBrowser.fbp,
        metaFbc: metaBrowser.fbc,
      };

      // Monthly autopay → Razorpay Subscription; one-time → Razorpay Order.
      const endpoint = monthly ? "/payments/subscription" : "/payments/order";
      const createRes = await fetch(`${apiBase()}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          monthly
            ? { ...baseBody, sevaUnitLabel: unitLabel }
            : {
                ...baseBody,
                // Maha Prasadam courier details — backend stores these on the donation
                // (wantPrasadam + structured prasadamAddress) and feeds them to the
                // DCC delivery sync and receipt. Only sent when opted in.
                mahaprasadam: wantsMahaPrasadam,
                prasadamAddress: wantsMahaPrasadam
                  ? {
                      street: form.addressLine.trim(),
                      city: form.city.trim(),
                      state: form.state.trim(),
                      pincode: form.pincode.trim(),
                      country: "India",
                    }
                  : undefined,
              }
        ),
      });

      if (!createRes.ok) {
        throw new Error(
          monthly
            ? "Unable to start the monthly donation. Please try again."
            : "Unable to create payment order. Please try again."
        );
      }
      const created = await createRes.json();

      await razorpayReady();
      const win = window as unknown as { Razorpay?: RazorpayConstructor };
      if (!win.Razorpay) {
        offerUpi({ donationId: created.donationId, orderId: created.orderId, amount: monthly ? 0 : finalAmount, campaign: sevaName, donorName: form.name });
        return;
      }

      const checkoutOptions: Record<string, unknown> = {
        key: created.key,
        name: "Hare Krishna Movement Vizag",
        description: `${sevaName}${monthly ? " — Monthly" : ""} — Hare Krishna Vaikuntham Temple`,
        prefill: { name: form.name, email: prefillEmail(form.email), contact: form.mobile },
        notes: {
          sourcePage,
          sevaName,
          sevaType: orderType,
          campaignerSlug: campaigner?.slug || "",
          // Flag only — the full courier address is stored on the donation in our
          // DB, so we don't send the donor's home address to Razorpay.
          ...(wantsMahaPrasadam && !monthly ? { mahaPrasadam: "yes" } : {}),
        },
        handler: async (response: Record<string, string>) => {
          try {
            const verifyRes = await fetch(`${apiBase()}/payments/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                donationId: created.donationId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                razorpay_subscription_id: response.razorpay_subscription_id,
              }),
            });
            if (!verifyRes.ok) throw new Error("Payment verification failed.");
            trackPurchase({ value: finalAmount, eventId: metaEventId, content_name: sevaName });
            // Send the donor to the thank-you page with their offering details.
            const params = new URLSearchParams({
              amount: String(finalAmount),
              units: String(units),
              type: campaignType,
              ...(isGolden ? { tier: "golden" } : {}),
              ...(monthly ? { recurring: "1" } : {}),
            });
            router.push(`/sqft-seva-campaign/thank-you?${params.toString()}`);
            return;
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
            offerUpi({ donationId: created.donationId, orderId: created.orderId, amount: monthly ? 0 : finalAmount, campaign: sevaName, donorName: form.name });
          },
        },
        theme: { color: "#D69E2E" },
      };
      // Subscriptions authorise via subscription_id (no amount/order_id);
      // one-time payments pass the order and amount.
      if (monthly) {
        checkoutOptions.subscription_id = created.subscriptionId;
      } else {
        checkoutOptions.amount = Math.round(finalAmount * 100);
        checkoutOptions.currency = "INR";
        checkoutOptions.order_id = created.orderId;
      }

      new win.Razorpay(checkoutOptions).open();
    } catch (err) {
      setStatus({ type: "error", message: err instanceof Error ? err.message : "Something went wrong." });
      setSubmitting(false);
    }
  };

  const campaignPath = campaignType === "BRICK" ? "brickseva" : "sqft-seva-campaign";
  const shareUrl = campaigner && typeof window !== "undefined"
    ? `${window.location.origin}/${campaignPath}/c/${campaigner.slug}`
    : "";

  const handleShareCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    });
  };

  return (
    <PageLayout whatsappNumber={SEVA_WHATSAPP_NUMBER}>
      {upiFallbackDialog}
      <SearchParamsWatcher onChange={setSearchParams} />
      <main className="bg-white pt-[var(--header-h)]">
        {/* Hero section — full‑width banner */}
        <HeroSection
          scrollToDonate={scrollToDonate}
          config={config}
          hideTitle
          rounded
        />
        {campaignType === "BRICK" ? <BrickIntro config={config} stats={stats} /> : <SqftIntro config={config} stats={stats} />}

        {/* Brick Seva only: "Every brick, laid with your name" - first thing after the banner.
            It picks a quantity and a name and hands them to the donation form just below. */}
        {campaignType === "BRICK" ? (
          <BrickWallBuilder price={config.pricePerUnit} stats={stats} onSponsor={sponsorBricks} />
        ) : (
          <SqftFloorBuilder price={config.pricePerUnit} stats={stats} onSponsor={sponsorBricks} />
        )}

        {/* Campaigner card (P2P pages only) */}
        {campaigner && (
          <CampaignerCard
            campaigner={campaigner}
            price={price}
            campaignerSqftRaised={campaignerSqftRaised}
            scrollToDonate={scrollToDonate}
            shareUrl={shareUrl}
            copiedShare={copiedShare}
            handleShareCopy={handleShareCopy}
            config={config}
          />
        )}

        {/* Donation form — the core interactive section */}
        <div id="donate" className="scroll-mt-20">
        <DonationFormSection
          price={price}
          minCustomAmount={config.minCustomAmount}
          sqftCount={sqftCount}
          useCustom={useCustom}
          customAmount={customAmount}
          form={form}
          want80G={want80G}
          monthly={monthly}
          setMonthly={setMonthly}
          wantsMahaPrasadam={wantsMahaPrasadam}
          mahaPrasadamEligible={addonsEligible}
          addonsEligible={addonsEligible}
          submitting={submitting}
          status={status}
          copiedField={copiedField}
          bankDetails={BANK_DETAILS}
          email={config.email}
          finalAmount={finalAmount}
          setSqftCount={setSqftCount}
          setUseCustom={setUseCustom}
          setCustomAmount={setCustomAmount}
          setForm={setForm}
          setWant80G={setWant80G}
          setWantsMahaPrasadam={setWantsMahaPrasadam}
          handleSubmit={handleSubmit}
          handleCopy={handleCopy}
          config={config}
          goldenTier={goldenTier}
          tier={tier}
          onTierChange={changeTier}
          unitName={unitName}
          unitNamePlural={unitNamePlural}
        />
        </div>

        {/* The construction video and site photos come first, right under the form, so a donor
            sees the temple actually rising (on Brick Seva, before the Golden Brick offer). */}
        <ConstructionStatusSection scrollToDonate={scrollToDonate} />

        {/* Golden Brick Seva — the limited golden-brick tier, directly under the
            form so it is seen without a long scroll, while still leaving the
            standard offering as the first call to action. */}
        {goldenTier && <GoldenBrickSection tier={goldenTier} onOffer={offerGoldenBrick} />}

        {/* Inside the temple — sacred spaces, above the donor privileges */}
        <TempleFeaturesSection />

        {/* Donor privileges */}
        {/* Brick Seva only: what happens to the brick, straight into what the donor receives. */}
        {campaignType === "BRICK" ? <BrickJourney /> : <SqftJourney />}

        {campaignType === "BRICK" ? (
          <BrickBenefits config={config} />
        ) : (
          // Square Foot Seva keeps its richer privileges list and photo carousel (sankalp and
          // aarti, books, Narasimha Kavach Sutra...); the id lets the intro's button scroll here.
          <div id="brick-benefits" className="scroll-mt-20">
            <DonorPrivilegesSection scrollToDonate={scrollToDonate} config={config} />
          </div>
        )}

        {/* ₹5 Lakh Seva — Square Foot campaign only (beneath the donor privileges) */}
        {campaignType === "SQFT" && (
          <FiveLakhSevaSection scrollToDonate={scrollToDonateWith5Lakh} config={config} />
        )}

        {/* Testimonials — new */}
        <TestimonialsSection config={config} />

        {/* Donor wall */}
        {campaignType === "BRICK" ? (
          <BrickWallOfNames stats={stats} price={price} onDonate={scrollToDonate} />
        ) : (
          <DonorWallSection
          stats={stats}
          wallTab={wallTab}
          setWallTab={setWallTab}
          price={price}
          config={config}
        />
        )}

        {/* About / inspiration */}
        <AboutSection
          aboutImage={config.aboutImage}
          scrollToDonate={scrollToDonate}
          config={config}
        />

        {/* Scriptural significance of temple construction */}
        <ImportanceSection />

        {/* Gallery */}
        <GallerySection />

        {/* Final CTA — below Temple & Seva Glimpses */}
        {campaignType === "BRICK" ? <BrickFinalCta config={config} /> : <SqftFinalCta config={config} />}

        {/* Founder's words */}
        <FounderSection />

        {/* Start your fundraising campaign */}
        <FundraisingCtaSection campaignType={campaignType} />

        {/* FAQ */}
        <FaqSection faqs={FAQS(config)} />

        {/* Sticky mobile donate bar */}
        <StickyMobileBar scrollToDonate={scrollToDonate} visible={showSticky} />
      </main>
    </PageLayout>
  );
}
