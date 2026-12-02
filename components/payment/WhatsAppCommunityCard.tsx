import { Bell, ImageIcon, CalendarHeart, ArrowRight } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/EE8TG4GJAtT29MNTeipGSV";

/**
 * "Join our WhatsApp community" card for the thank-you pages. Shown right after a
 * payment so donors can get the daily darshan and temple updates. No client state,
 * so it works in both server and client pages.
 */
export default function WhatsAppCommunityCard({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Join our WhatsApp community"
      className={`relative overflow-hidden rounded-3xl border border-[#BFE9CF] bg-gradient-to-br from-[#F1FBF5] via-white to-[#E6F8EE] text-left shadow-[0_18px_40px_-24px_rgba(18,140,126,0.55)] ${className}`}
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#25D366] via-[#128C7E] to-[#25D366]" />
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#25D366]/10" />

      <div className="relative p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#25D366] to-[#128C7E] shadow-[0_10px_22px_-8px_rgba(18,140,126,0.8)]">
            <WhatsAppIcon className="h-8 w-8 fill-white" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#128C7E]">Stay connected</p>
            <h2 className="mt-0.5 font-heading text-xl font-bold leading-snug text-ink sm:text-2xl">
              Join our WhatsApp Community
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
              Get the daily darshan of Sri Sri Radha Madan Mohan and temple updates, straight on your phone.
            </p>
          </div>
        </div>

        <ul className="mt-4 grid gap-2 text-[13px] font-medium text-ink/80 sm:grid-cols-3">
          <li className="flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 ring-1 ring-[#CDEEDB]">
            <ImageIcon className="h-4 w-4 shrink-0 text-[#128C7E]" /> Daily darshan
          </li>
          <li className="flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 ring-1 ring-[#CDEEDB]">
            <CalendarHeart className="h-4 w-4 shrink-0 text-[#128C7E]" /> Festival updates
          </li>
          <li className="flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 ring-1 ring-[#CDEEDB]">
            <Bell className="h-4 w-4 shrink-0 text-[#128C7E]" /> Seva news
          </li>
        </ul>

        <a
          href={WHATSAPP_COMMUNITY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-5 flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-b from-[#2BD96C] to-[#1DA851] px-6 text-[15px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(29,168,81,0.9)] transition hover:brightness-105 active:scale-[0.99]"
        >
          <WhatsAppIcon className="h-5 w-5 fill-white" />
          <span className="whitespace-nowrap">Join on WhatsApp</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </a>
        <p className="mt-2 text-center text-[11px] text-ink/50">Free to join. You can leave any time.</p>
      </div>
    </section>
  );
}
