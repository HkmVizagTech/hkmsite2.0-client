"use client";

// Admin pages must never be statically cached at the CDN edge — they show
// live, admin-managed data and a stale cached shell can end up referencing
// an old JS bundle indefinitely.
export const dynamic = "force-dynamic";

import { authFetch } from "@/lib/authClient";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  IndianRupee, Search, Download, Eye, TrendingUp, Users, Calendar, CreditCard, Smartphone, Banknote, Loader2, AlertTriangle,
  LayoutDashboard, Repeat, Receipt, PenLine, BarChart3, RefreshCw, FilterX, MessageCircle, Check, Copy, ChevronLeft, ChevronRight,
  type LucideIcon,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UtmBuilderTab from "@/app/donations/admin/UtmBuilderTab";
import { StatCard, StatGrid, type StatCardProps } from "@/components/admin/StatCard";
import SiteUtmAnalyticsTab from "./SiteUtmAnalyticsTab";
import ManualEntryTab from "./ManualEntryTab";
import ReportsTab from "./ReportsTab";
import DccReceiptsTab from "@/components/admin/DccReceiptsTab";
import NeedsWhatsAppTab from "./NeedsWhatsAppTab";
import PrasadamTab from "@/components/admin/PrasadamTab";
import UpiMatchTab from "./UpiMatchTab";
import PaymentFailuresTab from "./PaymentFailuresTab";
import MonthlySevaTab from "./MonthlySevaTab";
import DonationDetail, { whatsappLink } from "./DonationDetail";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") || "http://localhost:3003";


// How a hand-entered donation (on this admin, or raised from DRM) was paid.
// These have no Razorpay payment, so "method" is empty and the table said N/A.
const MANUAL_MODES: Record<string, string> = { cash: "Cash", cheque: "Cheque", upi: "UPI", bank: "Bank Transfer" };
const paidBy = (d: any): string =>
  d.method || (d.manualEntry || d.utrNumber ? MANUAL_MODES[d.manualPaymentMode] || "Offline" : d.razorpayPaymentId ? "Card/UPI" : "N/A");
// The id that traces the payment: Razorpay's for a website payment, else the
// UTR / cheque no. typed for a hand-entered one.
const paymentRef = (d: any): string => d.razorpayPaymentId || d.utrNumber || d.transactionId || "";

const methodIcons: Record<string, typeof CreditCard> = {
  UPI: Smartphone,
  Card: CreditCard,
  "Net Banking": Banknote,
  Cash: IndianRupee,
  Cheque: Banknote,
  "Bank Transfer": Banknote,
};

// ── Dates are IST calendar days, the way the server reads From/To (the browser's UTC date is a day behind before 5:30 am).
const ymd = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const addDays = (s: string, n: number) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const DATE_PRESETS: { key: string; label: string; range: () => [string, string] }[] = [
  { key: "today", label: "Today", range: () => { const t = ymd(new Date()); return [t, t]; } },
  { key: "yesterday", label: "Yesterday", range: () => { const y = addDays(ymd(new Date()), -1); return [y, y]; } },
  { key: "7d", label: "Last 7 days", range: () => { const t = ymd(new Date()); return [addDays(t, -6), t]; } },
  { key: "30d", label: "Last 30 days", range: () => { const t = ymd(new Date()); return [addDays(t, -29), t]; } },
  { key: "month", label: "This month", range: () => { const t = ymd(new Date()); return [`${t.slice(0, 7)}-01`, t]; } },
  {
    key: "lastmonth",
    label: "Last month",
    range: () => {
      const first = `${ymd(new Date()).slice(0, 7)}-01`;
      const last = addDays(first, -1);
      return [`${last.slice(0, 7)}-01`, last];
    },
  },
];

const STATUS_CHIPS = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "needs_attention", label: "Needs attention" },
];

const TOP_TABS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "overview", label: "Overview", icon: LayoutDashboard },
  { value: "monthly-seva", label: "Monthly Seva", icon: Repeat },
  { value: "receipts", label: "Receipts", icon: Receipt },
  { value: "payment-issues", label: "Payment issues", icon: AlertTriangle },
  { value: "entry-prasadam", label: "Manual Entry & Prasadam", icon: PenLine },
  { value: "reports", label: "Reports", icon: BarChart3 },
];

/** A transaction id that copies on click and says so. */
function CopyId({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  if (!text) return <span className="text-muted-foreground">—</span>;
  return (
    <button
      type="button"
      title="Click to copy"
      onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400); }}
      className="group inline-flex max-w-[150px] items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
    >
      <span className="truncate">{text}</span>
      {done ? <Check className="h-3.5 w-3.5 shrink-0 text-[#027A48]" /> : <Copy className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />}
    </button>
  );
}

/** Whether the receipt and the WhatsApp message went out: the two things an admin chases. */
function DeliveryCell({ d }: { d: any }) {
  if (d.status !== "completed" && d.status !== "paid") return <span className="text-muted-foreground">—</span>;
  const wa = d.whatsappReceiptSentAt ? ["WhatsApp sent", "text-[#027A48]"] : d.whatsappReceiptError ? ["WhatsApp failed", "text-[#B42318]"] : ["WhatsApp not sent", "text-muted-foreground"];
  return (
    <div className="flex flex-col gap-0.5 whitespace-nowrap text-xs font-medium">
      <span className={d.receiptNumber ? "text-[#027A48]" : "text-[#B54708]"}>● {d.receiptNumber ? "Receipt issued" : "Receipt pending"}</span>
      <span className={wa[1]}>● {wa[0]}</span>
    </div>
  );
}

interface Stats {
  totalCollected: number;
  totalCompletedCount: number;
  totalTransactions: number;
  totalDonors: number;
  needsAttentionCount: number;
  thisMonth: { value: number; changePct: number | null; label: string };
  today?: { value: number; count: number };
  monthly: { month: string; amount: number; count: number }[];
  sevaWise: { name: string; value: number; count: number }[];
  sevaGroups?: { all: SevaGroup[]; month: SevaGroup[] };
}

type SevaGroup = { name: string; value: number; count: number; includes: string[] };

/**
 * Seva-wise split: one row per seva (spellings of the same seva merged on the server), largest first, as bars
 * with amount, share and count. The top 8 are shown; the rest sit under "Other sevas", opened on demand.
 */
function SevaSplit({ groups }: { groups?: { all: SevaGroup[]; month: SevaGroup[] } }) {
  const [period, setPeriod] = useState<"month" | "all">("month");
  const [showAll, setShowAll] = useState(false);
  const rows = (period === "month" ? groups?.month : groups?.all) || [];
  const total = rows.reduce((t, r) => t + r.value, 0);
  const TOP = 8;
  const top = rows.slice(0, TOP);
  const rest = rows.slice(TOP);
  const restTotal = rest.reduce((t, r) => t + r.value, 0);
  const restCount = rest.reduce((t, r) => t + r.count, 0);
  const max = Math.max(1, ...top.map((r) => r.value), restTotal);
  const pct = (v: number) => (total ? Math.round((v / total) * 1000) / 10 : 0);

  const Row = ({ name, value, count, title, muted }: { name: string; value: number; count: number; title?: string; muted?: boolean }) => (
    <div className="space-y-1" title={title}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className={`truncate ${muted ? "text-muted-foreground" : "font-medium"}`}>{name}</span>
        <span className="whitespace-nowrap tabular-nums">
          <span className="font-semibold">₹{Math.round(value).toLocaleString("en-IN")}</span>
          <span className="ml-1.5 text-xs text-muted-foreground">{pct(value)}% · {count}</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div className={`h-2 rounded-full ${muted ? "bg-muted-foreground/40" : "bg-[hsl(30,85%,50%)]"}`} style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }} />
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-2">
        <CardTitle className="text-lg">Seva-wise Split</CardTitle>
        <div className="flex rounded-lg border p-0.5 text-xs">
          {(["month", "all"] as const).map((p) => (
            <button
              key={p}
              onClick={() => { setPeriod(p); setShowAll(false); }}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {p === "month" ? "This month" : "All time"}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">{period === "month" ? "No donations yet this month" : "No seva data yet"}</p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              ₹{Math.round(total).toLocaleString("en-IN")} across {rows.length} seva{rows.length === 1 ? "" : "s"} · amount, share, donations
            </p>
            {top.map((r) => (
              <Row key={r.name} {...r} title={r.includes.length ? `Includes: ${r.includes.join(", ")}` : undefined} />
            ))}
            {rest.length > 0 && (
              <>
                <button onClick={() => setShowAll((v) => !v)} className="block w-full text-left">
                  <Row name={`Other sevas (${rest.length}) ${showAll ? "▲" : "▼"}`} value={restTotal} count={restCount} muted />
                </button>
                {showAll && (
                  <div className="space-y-2 border-l-2 pl-3">
                    {rest.map((r) => (
                      <Row key={r.name} {...r} title={r.includes.length ? `Includes: ${r.includes.join(", ")}` : undefined} />
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** Pill switcher for the screens grouped under one top-level tab. */
function SubTabs({ items }: { items: { value: string; label: string; content: React.ReactNode }[] }) {
  return (
    <Tabs defaultValue={items[0].value}>
      <TabsList className="h-auto max-w-full flex-wrap justify-start gap-1 p-1">
        {items.map((i) => (
          <TabsTrigger key={i.value} value={i.value} className="px-5 py-2.5 text-[15px]">
            {i.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((i) => (
        <TabsContent key={i.value} value={i.value} className="mt-5">
          {i.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default function AdminDonations() {
  const [search, setSearch] = useState("");
  const [sevaFilter, setSevaFilter] = useState("all");
  const [donations, setDonations] = useState<any[]>([]);
  const [selectedDonation, setSelectedDonation] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [exporting, setExporting] = useState(false);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [rangeTotalAmount, setRangeTotalAmount] = useState(0);
  const [tab, setTab] = useState("overview");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // The open tab lives in the address (?tab=reports): a refresh, or a link sent to a colleague, lands on the same tab.
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const t = qs.get("tab");
    if (t && TOP_TABS.some((x) => x.value === t)) setTab(t);
    const q = qs.get("q"); // e.g. from a donor's "View all their donations"
    if (q) setSearch(q);
  }, []);
  const changeTab = (v: string) => {
    setTab(v);
    const u = new URL(window.location.href);
    u.searchParams.set("tab", v);
    window.history.replaceState(null, "", u);
  };

  // "/" jumps to the search box, like most admin tools.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || el?.closest("input, textarea, select, [contenteditable]")) return;
      if (!searchRef.current) return;
      e.preventDefault();
      searchRef.current.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Fetch real aggregated stats from the server
  const loadStats = useCallback(() => {
    return authFetch(`${apiUrl}/donations/stats`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => { if (data.success) setStats(data.stats); })
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  }, []);
  useEffect(() => { loadStats(); }, [loadStats]);

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set("q", search);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (sevaFilter !== "all") params.set("type", sevaFilter);
      if (dateFrom) params.set("from", dateFrom);
      if (dateTo) params.set("to", dateTo);
      const res = await authFetch(`${apiUrl}/donations?${params.toString()}`, { credentials: "include" });
      if (!res.ok) return;
      const data = await res.json();
      setDonations(data.donations || []);
      setTotal(data.total || 0);
      setRangeTotalAmount(data.totalAmount || 0);
      setUpdatedAt(new Date());
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [page, limit, search, statusFilter, sevaFilter, dateFrom, dateTo]);

  useEffect(() => {
    const t = setTimeout(fetchDonations, 300);
    return () => clearTimeout(t);
  }, [fetchDonations]);

  // Pages through the whole filtered set rather than trusting a single large
  // request. The API caps a page at 1000 rows even in export mode, so asking
  // for ?limit=10000 quietly returned the cap and the CSV came out short — 200
  // rows of a 300-row export, with nothing on screen saying so.
  //
  // Looping on `total` means this is correct for any result size, and stays
  // correct if the server's cap is ever lowered again.
  const exportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (sevaFilter !== "all") params.set("type", sevaFilter);
      if (search) params.set("q", search);
      if (dateFrom) params.set("from", dateFrom);
      if (dateTo) params.set("to", dateTo);
      params.set("export", "1");

      const PAGE_SIZE = 1000;
      const MAX_PAGES = 100; // 100k rows — a stop so a bad `total` cannot spin forever
      const all: any[] = [];
      let total = Infinity;

      for (let pageNo = 1; pageNo <= MAX_PAGES; pageNo++) {
        params.set("limit", String(PAGE_SIZE));
        params.set("page", String(pageNo));
        const res = await authFetch(`${apiUrl}/donations?${params.toString()}`, { credentials: "include" });
        if (!res.ok) throw new Error(`Export failed (HTTP ${res.status})`);
        const data = await res.json();
        const batch: any[] = data.donations || [];
        if (typeof data.total === "number") total = data.total;
        all.push(...batch);
        // An empty page means we have everything, whatever `total` claimed.
        if (batch.length === 0 || all.length >= total) break;
      }

      const rows = all.map((d: any) => [
        paymentRef(d) || d.razorpayOrderId || d._id,
        d.donorName || "",
        d.donorEmail || "",
        d.donorMobile || "",
        d.amount,
        d.status,
        d.sevaName || d.type || "",
        d.receiptNumber || "",
        d.date ? new Date(d.date).toLocaleDateString("en-IN") : "",
        paidBy(d),
      ]);
      const headers = ["TXN ID", "Donor", "Email", "Mobile", "Amount", "Status", "Seva", "Receipt", "Date", "Paid by"];
      const csv = [headers.join(","), ...rows.map((r: string[]) => r.map((c: string) => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `donations-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      // Say plainly how many rows left the building, so a short file is never
      // mistaken for a complete one again.
      if (Number.isFinite(total) && all.length < total) {
        alert(`Exported ${all.length} of ${total} rows. Please report this — the export stopped early.`);
      }
    } catch (err: any) {
      alert(err?.message || "Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const sevaOptions = stats?.sevaWise?.map((s) => s.name) || [];
  const filtersActive = !!(search || sevaFilter !== "all" || statusFilter !== "all" || dateFrom || dateTo);
  const activePreset = DATE_PRESETS.find((p) => { const [f, t] = p.range(); return f === dateFrom && t === dateTo; })?.key;
  const goToTable = () => setTimeout(() => document.getElementById("donations-table")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  const applyRange = (key: string) => {
    const [f, t] = DATE_PRESETS.find((p) => p.key === key)!.range();
    setDateFrom(f); setDateTo(t); setPage(1);
  };
  const clearFilters = () => { setSearch(""); setSevaFilter("all"); setStatusFilter("all"); setDateFrom(""); setDateTo(""); setPage(1); };
  const refresh = () => { loadStats(); fetchDonations(); };
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Donations & Payments</h1>
          <p className="text-muted-foreground">Track every donation, receipt and payment in one place</p>
        </div>
        <div className="flex items-center gap-2">
          {updatedAt && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Updated {updatedAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })}
            </span>
          )}
          <Button variant="outline" className="gap-2" onClick={refresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button className="gap-2" onClick={exportCsv} disabled={exporting} title="Exports every row that matches the filters below">
            <Download className="w-4 h-4" /> {exporting ? "Exporting…" : "Export CSV"}
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={changeTab}>
        {/* Six groups instead of eleven tabs; related screens sit together as
            sub-tabs (SubTabs below), so nothing is more than one extra click. */}
        <TabsList className="h-auto w-fit max-w-full justify-start gap-1 overflow-x-auto p-1">
          {TOP_TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="gap-2 px-5 py-2.5 text-[15px]">
              <t.icon className="h-4 w-4" /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">

      {/* Stats Cards — real data from /donations/stats */}
      {statsLoading ? (
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading analytics...
        </div>
      ) : stats ? (
        <>
          <StatGrid cols={6}>
            {([
              { label: "Total Collected", value: `₹${stats.totalCollected.toLocaleString("en-IN")}`, icon: IndianRupee, sub: `${stats.totalCompletedCount} completed`, tone: "green", onClick: () => { setStatusFilter("completed"); setDateFrom(""); setDateTo(""); setPage(1); goToTable(); } },
              { label: "Today", value: `₹${(stats.today?.value || 0).toLocaleString("en-IN")}`, icon: IndianRupee, sub: `${stats.today?.count || 0} completed today`, tone: "green", onClick: () => { setStatusFilter("completed"); applyRange("today"); goToTable(); } },
              { label: "This Month", value: `₹${stats.thisMonth.value.toLocaleString("en-IN")}`, icon: TrendingUp, sub: stats.thisMonth.changePct !== null ? `${stats.thisMonth.changePct >= 0 ? "+" : ""}${stats.thisMonth.changePct}% vs last month` : stats.thisMonth.label, tone: "blue", onClick: () => { setStatusFilter("completed"); applyRange("month"); goToTable(); } },
              { label: "Total Donors", value: stats.totalDonors.toLocaleString("en-IN"), icon: Users, sub: "Unique donors", tone: "teal" },
              { label: "Transactions", value: stats.totalTransactions.toLocaleString("en-IN"), icon: Calendar, sub: "All records", tone: "purple" },
              { label: "Needs Attention", value: String(stats.needsAttentionCount || 0), icon: AlertTriangle, sub: stats.needsAttentionCount > 0 ? "Tap to review" : "All clear", tone: stats.needsAttentionCount > 0 ? "red" : "green", onClick: stats.needsAttentionCount > 0 ? () => { setStatusFilter("needs_attention"); setDateFrom(""); setDateTo(""); setPage(1); goToTable(); } : undefined },
            ] as StatCardProps[]).map((stat, i) => (
              <motion.div key={stat.label} className="h-full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <StatCard {...stat} />
              </motion.div>
            ))}
          </StatGrid>

          {/* Charts — real data */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-lg">Monthly Donations</CardTitle></CardHeader>
              <CardContent>
                {stats.monthly.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={stats.monthly}>
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Amount"]} />
                      <Bar dataKey="amount" fill="hsl(30,85%,50%)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No monthly data yet</p>
                )}
              </CardContent>
            </Card>
            <SevaSplit groups={stats.sevaGroups} />
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-red-50 p-6 text-center text-red-700">Failed to load analytics</div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchRef}
                placeholder="Search by name, email, phone or TXN ID   ( press / )"
                value={search}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10"
              />
            </div>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm lg:w-56"
              value={sevaFilter}
              onChange={(e) => { setSevaFilter(e.target.value); setPage(1); }}
            >
              <option value="all">All sevas</option>
              {sevaOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-14 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</span>
            {STATUS_CHIPS.map((c) => {
              const on = statusFilter === c.value;
              const attention = c.value === "needs_attention" ? stats?.needsAttentionCount || 0 : 0;
              return (
                <button
                  key={c.value}
                  onClick={() => { setStatusFilter(c.value); setPage(1); }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white text-foreground hover:bg-muted"}`}
                >
                  {c.label}
                  {attention > 0 && (
                    <span className={`rounded-full px-1.5 text-xs font-semibold ${on ? "bg-white/25 text-white" : "bg-[#F04438]/12 text-[#B42318]"}`}>{attention}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Dates */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-14 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Date</span>
            {DATE_PRESETS.map((p) => (
              <button
                key={p.key}
                onClick={() => (activePreset === p.key ? (setDateFrom(""), setDateTo(""), setPage(1)) : applyRange(p.key))}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${activePreset === p.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white text-foreground hover:bg-muted"}`}
              >
                {p.label}
              </button>
            ))}
            <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
            <Input type="date" value={dateFrom} max={dateTo || undefined} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="h-9 w-auto" aria-label="From date" />
            <span className="text-sm text-muted-foreground">to</span>
            <Input type="date" value={dateTo} min={dateFrom || undefined} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="h-9 w-auto" aria-label="To date" />
            {filtersActive && (
              <Button variant="ghost" className="ml-auto gap-1.5 text-muted-foreground" onClick={clearFilters}>
                <FilterX className="h-4 w-4" /> Clear all filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* What the filters add up to */}
      <div id="donations-table" className="flex scroll-mt-20 flex-wrap items-baseline justify-between gap-2 px-1">
        <p className="text-sm text-muted-foreground">
          {loading ? "Loading…" : (
            <>
              <span className="font-semibold text-foreground">{total.toLocaleString("en-IN")}</span> record{total === 1 ? "" : "s"}
              {" · "}
              <span className="font-semibold text-foreground">₹{rangeTotalAmount.toLocaleString("en-IN")}</span>{" "}
              {statusFilter === "all" ? "across all statuses (includes pending and failed)" : statusFilter === "needs_attention" ? "needing attention" : statusFilter}
              {dateFrom && dateTo ? ` · ${dateFrom} to ${dateTo}` : dateFrom ? ` · from ${dateFrom}` : dateTo ? ` · up to ${dateTo}` : ""}
            </>
          )}
        </p>
        <p className="hidden text-xs text-muted-foreground sm:block">Click a row for the full details and receipt actions</p>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">S.No</th>
                  <th className="px-4 py-3 text-left font-medium">TXN / Order</th>
                  <th className="px-4 py-3 text-left font-medium">Donor</th>
                  <th className="px-4 py-3 text-left font-medium">Seva</th>
                  <th className="px-4 py-3 text-left font-medium">Amount</th>
                  <th className="px-4 py-3 text-left font-medium">Method</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Receipt</th>
                  <th className="px-4 py-3 text-left font-medium">Date &amp; Time</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={10} className="py-10 text-center text-muted-foreground"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Loading…</td></tr>
                ) : donations.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center">
                      <p className="text-muted-foreground">No donations match these filters.</p>
                      {filtersActive && <Button variant="outline" className="mt-3 gap-1.5" onClick={clearFilters}><FilterX className="h-4 w-4" /> Clear filters</Button>}
                    </td>
                  </tr>
                ) : donations.map((d, i) => {
                  const MethodIcon = methodIcons[paidBy(d)] || IndianRupee;
                  const rowKey = d._id || d.id || d.transactionId || d.razorpayOrderId || `don-${i}`;
                  const wa = whatsappLink(d.donorMobile);
                  return (
                    <tr key={rowKey} className="cursor-pointer border-b hover:bg-muted/30" onClick={() => setSelectedDonation(d)}>
                      <td className="px-4 py-3 text-muted-foreground">{d.serialNo ?? "—"}</td>
                      <td className="px-4 py-3"><CopyId text={paymentRef(d) || d.razorpayOrderId || d._id} /></td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{d.donorName || "Anonymous"}</div>
                        {d.donorNameEnglish && <div className="text-xs text-muted-foreground">{d.donorNameEnglish}</div>}
                        <div className="text-xs text-muted-foreground">{d.donorMobile || d.donorEmail || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{d.sevaName || d.type || "-"}</div>
                        {d.sourcePage && <div className="max-w-[170px] truncate text-xs text-muted-foreground" title={d.sourcePage}>{d.sourcePage}</div>}
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums">₹{(d.amount || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <MethodIcon className="h-4 w-4 text-muted-foreground" />
                          <span>{paidBy(d)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={(d.status === "paid" || d.status === "completed") ? "bg-green-100 text-green-700" : d.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}>
                          {d.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3"><DeliveryCell d={d} /></td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs">
                        {/* the payment date (what the From/To filter uses); manual entries also say when they were entered */}
                        {new Date(d.date || d.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
                        <br />
                        {d.manualEntry ? (
                          <span className="text-amber-700" title="Manual entry: payment date as entered">
                            entered {new Date(d.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            {new Date(d.date || d.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {wa && (
                            <a href={wa} target="_blank" rel="noreferrer" title="Message on WhatsApp" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-[#027A48] hover:bg-muted">
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          )}
                          <Button variant="outline" className="h-8 w-8 p-0" title="View details" onClick={() => setSelectedDonation(d)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          {total > 0 ? `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total.toLocaleString("en-IN")}` : "No results"}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-1" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Previous</Button>
          <span className="px-2 text-sm tabular-nums">Page {page} of {totalPages}</span>
          <Button variant="outline" className="gap-1" disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
          <select value={String(limit)} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} className="h-10 rounded-md border border-input bg-background px-2 text-sm" aria-label="Rows per page">
            <option value="10">10 / page</option>
            <option value="20">20 / page</option>
            <option value="50">50 / page</option>
            <option value="100">100 / page</option>
          </select>
        </div>
      </div>

        </TabsContent>

        <TabsContent value="monthly-seva" className="mt-6">
          <MonthlySevaTab />
        </TabsContent>

        <TabsContent value="receipts" className="mt-6">
          <SubTabs
            items={[
              { value: "dcc", label: "DCC receipts", content: <DccReceiptsTab /> },
              { value: "whatsapp", label: "Needs WhatsApp", content: <NeedsWhatsAppTab /> },
            ]}
          />
        </TabsContent>

        <TabsContent value="payment-issues" className="mt-6">
          <SubTabs
            items={[
              { value: "failures", label: "Payment failures", content: <PaymentFailuresTab /> },
              { value: "upi", label: "UPI to Match", content: <UpiMatchTab /> },
            ]}
          />
        </TabsContent>

        <TabsContent value="entry-prasadam" className="mt-6">
          <SubTabs
            items={[
              { value: "manual", label: "Manual Entry", content: <ManualEntryTab /> },
              { value: "prasadam", label: "Prasadam", content: <PrasadamTab /> },
            ]}
          />
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <SubTabs
            items={[
              { value: "reports", label: "Reports", content: <ReportsTab /> },
              { value: "utm-analytics", label: "UTM Analytics", content: <SiteUtmAnalyticsTab /> },
              { value: "utm-builder", label: "UTM Builder", content: <UtmBuilderTab /> },
            ]}
          />
        </TabsContent>
      </Tabs>

      {/* Donation Detail Modal */}
      {selectedDonation && (
        <DonationDetail
          donation={selectedDonation}
          onClose={() => setSelectedDonation(null)}
          onChange={(d) => { setSelectedDonation(d); setDonations((rows) => rows.map((r) => (r._id === d._id ? { ...r, ...d } : r))); }}
        />
      )}
    </div>
  );
}
