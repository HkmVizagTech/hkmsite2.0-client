"use client";

import { Clock, Mail, MapPin, Navigation, Phone, Star, Facebook, Instagram, Youtube } from "lucide-react";
import Reveal from "@/components/site/Reveal";
import { DARSHAN_HOURS, FULL_ADDRESS, GOOGLE_REVIEW_URL, MAPS_EMBED_URL, MAPS_URL, TEMPLE } from "@/lib/templeInfo";

const SOCIALS = [
  { icon: Youtube, href: "https://www.youtube.com/user/harekrishnavizag", label: "YouTube" },
  { icon: Instagram, href: "https://www.instagram.com/harekrishnavizag/", label: "Instagram" },
  { icon: Facebook, href: "https://www.facebook.com/hkm.vizag/", label: "Facebook" },
];

/** Map and visitor details side by side, with Call, Email and Rate-us-on-Google actions. */
export default function VisitTempleSection() {
  const rows = [
    { icon: MapPin, label: "Address", value: FULL_ADDRESS },
    { icon: Clock, label: "Darshan timings", value: DARSHAN_HOURS.map((h) => `${h.display}`).join("  ·  ") },
    { icon: Phone, label: "Phone", value: TEMPLE.phone, href: TEMPLE.phoneHref },
    { icon: Mail, label: "Email", value: TEMPLE.email, href: `mailto:${TEMPLE.email}` },
  ];
  return (
    <section className="vk-section">
      <div className="vk-container">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center md:mb-10">
          <span className="vk-pill mb-4">Plan Your Visit</span>
          <h2 className="vk-h2">Visit Hare Krishna Vaikuntham</h2>
          <p className="vk-lead mt-3">Everyone is welcome for darshan, kirtan and prasadam.</p>
        </Reveal>

        <Reveal>
          <div className="grid overflow-hidden rounded-[28px] border border-vk-100 bg-white shadow-card lg:grid-cols-[1.15fr_1fr]">
            <div className="relative min-h-[300px] bg-vk-50 lg:min-h-full">
              <iframe
                title="Hare Krishna Vaikuntham on Google Maps"
                src={MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="vk-btn-gold absolute bottom-4 left-4 shadow-lg"
              >
                <Navigation className="h-4 w-4" /> Get Directions
              </a>
            </div>

            <div className="p-6 md:p-8">
              <dl className="space-y-4">
                {rows.map((r) => (
                  <div key={r.label} className="flex gap-4">
                    <span className="vk-icon-chip shrink-0">
                      <r.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{r.label}</dt>
                      <dd className="mt-0.5 break-words text-[15px] leading-relaxed text-foreground">
                        {r.href ? <a href={r.href} className="hover:text-vk-700">{r.value}</a> : r.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex items-center gap-2">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-vk-100 bg-vk-50 text-vk-700 transition-colors hover:bg-vk-700 hover:text-white"
                  >
                    <s.icon className="h-[18px] w-[18px]" />
                  </a>
                ))}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <a href={TEMPLE.phoneHref} className="vk-btn-primary min-h-[48px]">
                  <Phone className="h-4 w-4" /> Call Now
                </a>
                <a
                  href={`mailto:${TEMPLE.email}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-vk-200 bg-white px-5 text-[15px] font-bold text-vk-800 transition-colors hover:bg-vk-50"
                >
                  <Mail className="h-4 w-4" /> Email Us
                </a>
              </div>
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 text-[15px] font-bold text-amber-800 transition-colors hover:bg-amber-100"
              >
                <Star className="h-4 w-4 fill-current" /> Rate Us on Google
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
