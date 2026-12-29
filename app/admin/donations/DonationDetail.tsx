"use client";

// The Donation Details popup of /admin/donations: amount and status on top, then the donor, the payment,
// where the donation came from, and the receipt, each in its own group, with the receipt actions at the bottom.

import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, Phone, X } from "lucide-react";
import { authFetch } from "@/lib/authClient";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") || "http://localhost:3003";

const MANUAL_MODES: Record<string, string> = { cash: "Cash", cheque: "Cheque", upi: "UPI", bank: "Bank Transfer" };
export const paidByOf = (d: any): string =>
  d.method || (d.manualEntry || d.utrNumber ? MANUAL_MODES[d.manualPaymentMode] || "Offline" : d.razorpayPaymentId ? "Card/UPI" : "N/A");

/** "9876543210" -> wa.me link with the India country code (numbers already carrying 91 are kept). */
export const whatsappLink = (mobile?: string) => {
  const digits = String(mobile || "").replace(/\D/g, "");
  if (digits.length < 10) return "";
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
};

const when = (v: any, withTime = true) =>
  v
    ? new Date(v).toLocaleString("en-IN", withTime ? { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" } : { dateStyle: "medium", timeZone: "Asia/Kolkata" })
    : "";

function CopyValue({ text, mono }: { text: string; mono?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400); }}
      className={`group inline-flex max-w-full items-center gap-1.5 text-right ${mono ? "font-mono text-xs" : ""}`}
      title="Copy"
    >
      <span className="break-all">{text}</span>
      {done ? <Check className="h-3.5 w-3.5 shrink-0 text-[#027A48]" /> : <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />}
    </button>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">{title}</h3>
      <div className="detail-list">{children}</div>
    </section>
  );
}

function Row({ label, children, show = true }: { label: string; children: React.ReactNode; show?: boolean }) {
  if (!show) return null;
  return (
    <div className="detail-row">
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}

const statusTone = (s: string) =>
  s === "completed" || s === "paid" ? "bg-[#12B76A]/15 text-[#027A48]" : s === "pending" ? "bg-[#F79009]/15 text-[#B54708]" : "bg-[#F04438]/12 text-[#B42318]";

export default function DonationDetail({ donation, onClose, onChange }: { donation: any; onClose: () => void; onChange: (d: any) => void }) {
  const d = donation;
  const [busy, setBusy] = useState<string>("");
  const [receiptInput, setReceiptInput] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const call = async (key: string, path: string, init: RequestInit, ok: string, fail: string, after?: (j: any) => void) => {
    setBusy(key);
    try {
      const r = await authFetch(`${apiUrl}/donations/${d._id}/${path}`, { credentials: "include", ...init });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        toast({ title: j.message || ok });
        after?.(j);
      } else {
        // The server's reason (for DCC, the message DCC itself returned) tells the admin what to fix.
        toast({ title: j.message || fail, description: j.error ? `DCC said: "${j.error}"` : undefined, variant: "destructive" });
      }
    } catch {
      toast({ title: fail, variant: "destructive" });
    } finally {
      setBusy("");
    }
  };

  const wa = whatsappLink(d.donorMobile);
  const addr = d.prasadamAddress
    ? [[d.prasadamAddress.doorNo, d.prasadamAddress.house, d.prasadamAddress.street, d.prasadamAddress.area].filter(Boolean).join(", "),
       [[d.prasadamAddress.city, d.prasadamAddress.state].filter(Boolean).join(", "), d.prasadamAddress.pincode].filter(Boolean).join(" - ")].filter(Boolean).join("\n")
    : "";
  const utm = d.utm || {};
  const hasUtm = utm.source || utm.medium || utm.campaign;
  const needsReceiptNo = d.dccSyncStatus === "failed" || (!d.receiptNumber && d.status === "completed");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-black/[0.06] bg-white/90 px-6 pb-4 pt-5 backdrop-blur">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[28px] font-bold leading-none tracking-tight tabular-nums">₹{(d.amount || 0).toLocaleString("en-IN")}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusTone(d.status)}`}>{d.status}</span>
            </div>
            <p className="mt-1.5 truncate text-sm text-muted-foreground">
              {d.donorName || "Anonymous"} · {d.sevaName || d.type || "Donation"}
            </p>
            <p className="text-xs text-muted-foreground">{when(d.date || d.createdAt, !d.manualEntry)}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.07] text-muted-foreground transition-colors hover:bg-black/[0.12] hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Reach the donor */}
          {(wa || d.donorMobile || d.donorEmail) && (
            <div className="flex flex-wrap gap-2">
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#12B76A]/15 px-3.5 py-1.5 text-sm font-medium text-[#027A48] hover:bg-[#12B76A]/25">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {d.donorMobile && (
                <a href={`tel:${d.donorMobile}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5]/12 px-3.5 py-1.5 text-sm font-medium text-[#4338CA] hover:bg-[#4F46E5]/20">
                  <Phone className="h-4 w-4" /> Call
                </a>
              )}
            </div>
          )}

          <Group title="Donor">
            <Row label="Name">{d.donorName || "—"}</Row>
            {d.donorNameEnglish && <Row label="Name (English)">{d.donorNameEnglish}</Row>}
            <Row label="Phone">{d.donorMobile ? <CopyValue text={d.donorMobile} /> : "—"}</Row>
            <Row label="Email">{d.donorEmail ? <CopyValue text={d.donorEmail} /> : "—"}</Row>
            <Row label="Prasadam delivery" show={!!(d.wantPrasadam && addr)}><span className="whitespace-pre-line">{addr}</span></Row>
          </Group>

          <Group title="Payment">
            <Row label="Seva">{d.sevaName || d.type || "—"}</Row>
            <Row label="Paid by">{paidByOf(d)}</Row>
            <Row label={d.manualEntry ? "Payment date" : "Donated on"}>{when(d.date || d.createdAt, !d.manualEntry) || "—"}</Row>
            <Row label="Entered in admin" show={!!(d.manualEntry && d.createdAt)}>{when(d.createdAt)}</Row>
            <Row label="Payment ID">{d.razorpayPaymentId || d.transactionId ? <CopyValue mono text={d.razorpayPaymentId || d.transactionId} /> : "—"}</Row>
            <Row label="Order ID" show={!!d.razorpayOrderId}><CopyValue mono text={d.razorpayOrderId} /></Row>
            <Row label={d.manualPaymentMode === "cheque" ? "Cheque no." : d.manualPaymentMode === "cash" ? "Reference" : "UTR"} show={!!d.utrNumber}><CopyValue mono text={d.utrNumber} /></Row>
            <Row label="Note" show={!!d.manualEntryNote}>{d.manualEntryNote}</Row>
          </Group>

          <Group title="Where it came from">
            <Row label="Page">{d.sourcePage || "—"}</Row>
            <Row label="Campaign" show={!!hasUtm}>
              {[utm.source, utm.medium, utm.campaign].filter(Boolean).join(" / ")}
            </Row>
            <Row label="Content" show={!!utm.content}>{utm.content}</Row>
            <Row label="Term" show={!!utm.term}>{utm.term}</Row>
          </Group>

          <Group title="Receipt & delivery">
            <Row label="Receipt no.">{d.receiptNumber ? <CopyValue mono text={d.receiptNumber} /> : <span className="text-[#B54708]">Not issued yet</span>}</Row>
            <Row label="DCC sync">
              <span className={d.dccSyncStatus === "failed" ? "text-[#B42318]" : d.dccSyncStatus === "synced" ? "text-[#027A48]" : ""}>{d.dccSyncStatus || "—"}</span>
            </Row>
            <Row label="WhatsApp receipt">
              {d.whatsappReceiptSentAt ? (
                <span className="text-[#027A48]">Sent {when(d.whatsappReceiptSentAt)}</span>
              ) : d.whatsappReceiptError ? (
                <span className="text-[#B42318]">Failed</span>
              ) : (
                "Not sent"
              )}
            </Row>
          </Group>

          {needsReceiptNo && (
            <div className="rounded-[14px] bg-[#F79009]/10 p-4">
              <p className="mb-2 text-xs font-medium text-[#8A4B00]">If DCC already has this transaction, find its receipt number in DCC and enter it here:</p>
              <div className="flex gap-2">
                <input
                  value={receiptInput}
                  onChange={(e) => setReceiptInput(e.target.value)}
                  placeholder="e.g. HKMI|2026|D/VSP|5413"
                  className="h-10 min-w-0 flex-1 rounded-[10px] px-3 text-sm outline-none"
                />
                <Button
                  disabled={busy === "receipt"}
                  onClick={() => {
                    const val = receiptInput.trim();
                    if (!val) { toast({ title: "Enter the receipt number first", variant: "destructive" }); return; }
                    call("receipt", "receipt-number", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receiptNumber: val }) },
                      "Receipt number saved", "Failed to save", () => onChange({ ...d, receiptNumber: val, dccSyncStatus: "synced" }));
                  }}
                >
                  Save
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t border-black/[0.06] pt-4">
            <Button disabled={!!busy} onClick={() => call("resend", "resend-receipt", { method: "POST" }, "Receipt resync triggered", "Failed to resend receipt")}>
              {busy === "resend" ? "Sending…" : "Resend receipt"}
            </Button>
            <Button variant="outline" disabled={!!busy} onClick={() => call("wa", "resend-whatsapp", { method: "POST" }, "WhatsApp receipt sent", "Failed to send WhatsApp receipt")}>
              {busy === "wa" ? "Sending…" : "Resend WhatsApp"}
            </Button>
            <Button variant="outline" onClick={() => { navigator.clipboard.writeText(JSON.stringify(d, null, 2)); toast({ title: "Copied the full record" }); }}>
              Copy JSON
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
