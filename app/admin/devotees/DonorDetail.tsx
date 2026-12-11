"use client";

// The donor popup of /admin/devotees: who they are and what they have given at the top, ways to reach them,
// whose donor they are (the temple devotee whose DCC id is sent with their donations), and their giving history.

import { useEffect } from "react";
import { Mail, MessageCircle, Phone, X } from "lucide-react";
import { whatsappLink } from "@/app/admin/donations/DonationDetail";

export type DonorForDetail = {
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  donations: number;
  totalAmount: number;
  firstDonation: string;
  lastDonation: string;
  status: "active" | "patron" | "new";
  devoteeId?: number;
  devoteeCode?: string;
  devoteeName?: string;
};

const initials = (name: string) => name.split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?";
const day = (v: string) => (v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const STATUS = {
  patron: { label: "Patron", pill: "bg-[#FF9500]/15 text-[#C93400]", avatar: "from-[#FFCC00] to-[#FF9500]", hero: "from-[#FFF6E0]" },
  new: { label: "New donor", pill: "bg-[#007AFF]/12 text-[#0A6CDC]", avatar: "from-[#5AC8FA] to-[#007AFF]", hero: "from-[#EAF3FF]" },
  active: { label: "Active donor", pill: "bg-[#34C759]/15 text-[#248A3D]", avatar: "from-[#5AC8FA] to-[#007AFF]", hero: "from-[#EAF3FF]" },
} as const;

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">{title}</h3>
      <div className="ios-detail-list">{children}</div>
    </section>
  );
}

export default function DonorDetail({ donor, onClose }: { donor: DonorForDetail; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const st = STATUS[donor.status] || STATUS.active;
  const wa = whatsappLink(donor.phone);
  const find = donor.phone || donor.email || donor.name;
  const avg = donor.donations ? donor.totalAmount / donor.donations : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Who they are, and what they have given */}
        <div className={`relative bg-gradient-to-b ${st.hero} to-white px-6 pb-4 pt-6 text-center`}>
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.07] text-muted-foreground transition-colors hover:bg-black/[0.12] hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b ${st.avatar} text-xl font-semibold text-white shadow-md ring-4 ring-white`}>
            {initials(donor.name)}
          </div>
          <h2 className="mt-3 break-words text-xl font-bold leading-tight">{donor.name}</h2>
          <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${st.pill}`}>{st.label}</span>
            <span>Donor since {new Date(donor.firstDonation).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>
          </div>
          <p className="mt-3 text-[30px] font-bold leading-none tracking-tight tabular-nums">{inr(donor.totalAmount)}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            given across {donor.donations} donation{donor.donations === 1 ? "" : "s"}
          </p>
        </div>

        <div className="space-y-4 px-6 pb-5 pt-1">
          {(wa || donor.phone || donor.email) && (
            <div className="flex flex-wrap justify-center gap-2">
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/15 px-4 py-2 text-sm font-medium text-[#248A3D] hover:bg-[#34C759]/25">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {donor.phone && (
                <a href={`tel:${donor.phone}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#007AFF]/12 px-4 py-2 text-sm font-medium text-[#0A6CDC] hover:bg-[#007AFF]/20">
                  <Phone className="h-4 w-4" /> Call
                </a>
              )}
              {donor.email && (
                <a href={`mailto:${donor.email}`} className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.06] px-4 py-2 text-sm font-medium text-foreground hover:bg-black/[0.1]">
                  <Mail className="h-4 w-4" /> Email
                </a>
              )}
            </div>
          )}

          <Group title="Contact">
            <div className="ios-detail-row"><span>Phone</span><span>{donor.phone || "—"}</span></div>
            <div className="ios-detail-row"><span>Email</span><span>{donor.email || "—"}</span></div>
            <div className="ios-detail-row"><span>City</span><span>{donor.city || "—"}</span></div>
          </Group>

          <Group title="Whose donor">
            <div className="ios-detail-row">
              <span>Devotee code</span>
              <span>
                {donor.devoteeCode ? (
                  <span className="rounded-md bg-[#007AFF]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#0A6CDC]">{donor.devoteeCode}</span>
                ) : donor.devoteeId != null ? (
                  <span className="rounded-md bg-black/[0.06] px-2 py-0.5 font-mono text-xs font-semibold text-muted-foreground">ID {donor.devoteeId}</span>
                ) : "—"}
              </span>
            </div>
            <div className="ios-detail-row"><span>Devotee</span><span>{donor.devoteeName || "—"}</span></div>
            <div className="ios-detail-row"><span>DCC id sent</span><span>{donor.devoteeId ?? "—"}</span></div>
          </Group>

          <Group title="Giving">
            <div className="ios-detail-row"><span>First donation</span><span>{day(donor.firstDonation)}</span></div>
            <div className="ios-detail-row"><span>Last donation</span><span>{day(donor.lastDonation)}</span></div>
            <div className="ios-detail-row"><span>Average per donation</span><span>{inr(avg)}</span></div>
          </Group>

          <a
            href={`/admin/donations?q=${encodeURIComponent(find)}`}
            className="flex w-full items-center justify-center rounded-[12px] bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90"
          >
            View all their donations
          </a>
        </div>
      </div>
    </div>
  );
}
