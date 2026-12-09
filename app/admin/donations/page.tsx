"use client";

// Admin pages must never be statically cached at the CDN edge — they show
// live, admin-managed data and a stale cached shell can end up referencing
// an old JS bundle indefinitely.
export const dynamic = "force-dynamic";

import { authFetch } from "@/lib/authClient";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  IndianRupee, Search, Download, Eye, TrendingUp, Users, Calendar, CreditCard, Smartphone, Banknote, X, Loader2, AlertTriangle, CalendarRange,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UtmBuilderTab from "@/app/donations/admin/UtmBuilderTab";
import SiteUtmAnalyticsTab from "./SiteUtmAnalyticsTab";
import ManualEntryTab from "./ManualEntryTab";
import ReportsTab from "./ReportsTab";
import DccReceiptsTab from "@/components/admin/DccReceiptsTab";
import NeedsWhatsAppTab from "./NeedsWhatsAppTab";
import PrasadamTab from "@/components/admin/PrasadamTab";
import UpiMatchTab from "./UpiMatchTab";
import PaymentFailuresTab from "./PaymentFailuresTab";
import MonthlySevaTab from "./MonthlySevaTab";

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
      <TabsList className="h-auto max-w-full flex-wrap justify-start gap-2 bg-transparent p-0">
        {items.map((i) => (
          <TabsTrigger
            key={i.value}
            value={i.value}
            className="rounded-full border border-border px-3 py-1.5 text-sm data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
          >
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

  // Fetch real aggregated stats from the server
  useEffect(() => {
    setStatsLoading(true);
    authFetch(`${apiUrl}/donations/stats`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => { if (data.success) setStats(data.stats); })
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  }, []);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Donations & Payments</h1>
          <p className="text-muted-foreground">Track all seva donations and payment details</p>
        </div>
        <Button className="gap-2 bg-transparent border border-border text-foreground hover:bg-muted" onClick={exportCsv} disabled={exporting}>
          <Download className="w-4 h-4" /> {exporting ? "Exporting…" : "Export CSV"}
        </Button>
      </div>

      <Tabs defaultValue="overview">
        {/* Six groups instead of eleven tabs; related screens sit together as
            sub-tabs (SubTabs below), so nothing is more than one extra click. */}
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="monthly-seva">Monthly Seva</TabsTrigger>
          <TabsTrigger value="receipts">Receipts</TabsTrigger>
          <TabsTrigger value="payment-issues">Payment issues</TabsTrigger>
          <TabsTrigger value="entry-prasadam">Manual Entry &amp; Prasadam</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">

      {/* Stats Cards — real data from /donations/stats */}
      {statsLoading ? (
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading analytics...
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {[
              { label: "Total Collected", value: `₹${stats.totalCollected.toLocaleString("en-IN")}`, icon: IndianRupee, sub: `${stats.totalCompletedCount} completed`, color: "text-green-600" },
              { label: "Today", value: `₹${(stats.today?.value || 0).toLocaleString("en-IN")}`, icon: IndianRupee, sub: `${stats.today?.count || 0} completed today`, color: "text-green-600" },
              { label: "This Month", value: `₹${stats.thisMonth.value.toLocaleString("en-IN")}`, icon: TrendingUp, sub: stats.thisMonth.changePct !== null ? `${stats.thisMonth.changePct >= 0 ? "+" : ""}${stats.thisMonth.changePct}% vs last month` : stats.thisMonth.label, color: "text-primary" },
              { label: "Total Donors", value: stats.totalDonors.toLocaleString("en-IN"), icon: Users, sub: "Unique donors", color: "text-blue-500" },
              { label: "Transactions", value: stats.totalTransactions.toLocaleString("en-IN"), icon: Calendar, sub: "All records", color: "text-purple-500" },
              { label: "Needs Attention", value: String(stats.needsAttentionCount || 0), icon: AlertTriangle, sub: "Receipt / WhatsApp issues", color: stats.needsAttentionCount > 0 ? "text-red-500" : "text-green-600", onClick: stats.needsAttentionCount > 0 ? () => { setStatusFilter("needs_attention"); setPage(1); } : undefined },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={stat.onClick ? "cursor-pointer hover:ring-2 hover:ring-primary/30 transition-shadow" : ""} onClick={stat.onClick}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                        <span className="text-xs text-muted-foreground">{stat.sub}</span>
                      </div>
                      <div className={`p-2.5 rounded-xl bg-muted ${stat.color}`}>
                        <stat.icon className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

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
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name, email or TXN ID" value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
        </div>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={sevaFilter}
          onChange={(e) => { setSevaFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Sevas</option>
          {sevaOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="needs_attention">Needs Attention</option>
        </select>
      </div>

      {/* Date range filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarRange className="h-4 w-4" /> From
          </label>
          <Input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            className="w-auto"
          />
          <label className="text-sm text-muted-foreground">To</label>
          <Input
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            className="w-auto"
          />
          {(dateFrom || dateTo) && (
            <Button
              className="h-9 px-2 text-xs bg-transparent border border-border text-foreground hover:bg-muted"
              onClick={() => { setDateFrom(""); setDateTo(""); setPage(1); }}
            >
              Clear
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "Today", days: 0 },
            { label: "Last 7 days", days: 7 },
            { label: "Last 30 days", days: 30 },
            { label: "This month", days: -1 },
          ].map((preset) => (
            <Button
              key={preset.label}
              className="h-8 px-3 text-xs bg-transparent border border-border text-foreground hover:bg-muted"
              onClick={() => {
                const today = new Date();
                const toStr = today.toISOString().slice(0, 10);
                let fromStr = toStr;
                if (preset.days === -1) {
                  fromStr = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);
                } else if (preset.days > 0) {
                  const d = new Date(today);
                  d.setDate(d.getDate() - preset.days);
                  fromStr = d.toISOString().slice(0, 10);
                }
                setDateFrom(fromStr);
                setDateTo(toStr);
                setPage(1);
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      {(dateFrom || dateTo) && !loading && (
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{total}</span> record{total === 1 ? "" : "s"} · {" "}
          <span className="font-semibold text-foreground">₹{rangeTotalAmount.toLocaleString("en-IN")}</span> total
          {statusFilter === "all" ? " across all statuses (includes pending/failed)" : ` (${statusFilter})`}
          {dateFrom && dateTo ? ` between ${dateFrom} and ${dateTo}` : dateFrom ? ` from ${dateFrom} onward` : ` up to ${dateTo}`}
        </p>
      )}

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
                  <th className="px-4 py-3 text-left font-medium">Phone</th>
                  <th className="px-4 py-3 text-left font-medium">Seva</th>
                  <th className="px-4 py-3 text-left font-medium">Amount</th>
                  <th className="px-4 py-3 text-left font-medium">Method</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Date &amp; Time</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={10} className="text-center py-8 text-muted-foreground"><Loader2 className="inline mr-2 h-4 w-4 animate-spin" />Loading...</td></tr>
                ) : donations.length === 0 ? (
                  <tr><td colSpan={10} className="text-center py-6 text-muted-foreground">No donations found.</td></tr>
                ) : donations.map((d, i) => {
                  const MethodIcon = methodIcons[paidBy(d)] || IndianRupee;
                  const rowKey = d._id || d.id || d.transactionId || d.razorpayOrderId || `don-${i}`;
                  return (
                    <tr key={rowKey} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3 text-muted-foreground">{d.serialNo ?? "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs">{paymentRef(d) || d.razorpayOrderId || d._id}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{d.donorName || "Anonymous"}</div>
                        <div className="text-xs text-muted-foreground">{d.donorEmail || "-"}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{d.donorMobile || "-"}</td>
                      <td className="px-4 py-3">{d.sevaName || d.type || "-"}</td>
                      <td className="px-4 py-3 font-semibold">₹{(d.amount || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <MethodIcon className="w-4 h-4 text-muted-foreground" />
                          <span>{paidBy(d)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={(d.status === "paid" || d.status === "completed") ? "bg-green-100 text-green-700" : d.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}>
                          {d.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs">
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
                      <td className="px-4 py-3 flex gap-2">
                        <Button className="p-2 h-auto bg-transparent border border-border text-foreground hover:bg-muted" onClick={() => setSelectedDonation(d)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button className="p-2 h-auto bg-transparent border border-border text-foreground hover:bg-muted" onClick={() => navigator.clipboard.writeText(d.razorpayOrderId || d.transactionId || "")}>Copy</Button>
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
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {total > 0 ? `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total}` : "No results"}
        </div>
        <div className="flex items-center gap-2">
          <Button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
          <span className="text-sm px-2">Page {page}</span>
          <select value={String(limit)} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} className="rounded-md border border-input bg-background px-2 py-1 text-sm">
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
          <Button disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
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
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setSelectedDonation(null)}>
          <div className="bg-background rounded-2xl p-6 w-full max-w-md shadow-elevated max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading text-xl font-bold">Donation Details</h2>
              <button onClick={() => setSelectedDonation(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">TXN ID</span><span className="font-mono">{selectedDonation.transactionId || selectedDonation.razorpayPaymentId || selectedDonation._id || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Donor</span><span>{selectedDonation.donorName || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{selectedDonation.donorEmail || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Seva</span><span>{selectedDonation.sevaName || selectedDonation.type || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{selectedDonation.donorMobile || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-semibold">₹{(selectedDonation.amount || 0).toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{selectedDonation.manualEntry ? "Payment date" : "Donated On"}</span><span>{selectedDonation.date || selectedDonation.createdAt ? new Date(selectedDonation.date || selectedDonation.createdAt).toLocaleString("en-IN", selectedDonation.manualEntry ? { dateStyle: "medium", timeZone: "Asia/Kolkata" } : { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "-"}</span></div>
              {selectedDonation.manualEntry && selectedDonation.createdAt && (
                <div className="flex justify-between"><span className="text-muted-foreground">Entered in admin</span><span>{new Date(selectedDonation.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">Source Page</span><span className="text-right max-w-[60%] break-words">{selectedDonation.sourcePage || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">UTM Source</span><span>{selectedDonation.utm?.source || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">UTM Medium</span><span>{selectedDonation.utm?.medium || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">UTM Campaign</span><span>{selectedDonation.utm?.campaign || "-"}</span></div>
              {selectedDonation.utm?.content && (
                <div className="flex justify-between"><span className="text-muted-foreground">UTM Content</span><span>{selectedDonation.utm.content}</span></div>
              )}
              {selectedDonation.utm?.term && (
                <div className="flex justify-between"><span className="text-muted-foreground">UTM Term</span><span>{selectedDonation.utm.term}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">Order ID</span><span className="font-mono text-xs break-all">{selectedDonation.razorpayOrderId || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Paid by</span><span>{paidBy(selectedDonation)}</span></div>
              {selectedDonation.utrNumber && (
                <div className="flex justify-between"><span className="text-muted-foreground">{selectedDonation.manualPaymentMode === "cheque" ? "Cheque No." : selectedDonation.manualPaymentMode === "cash" ? "Reference" : "Transaction ID (UTR)"}</span><span className="font-mono text-xs break-all">{selectedDonation.utrNumber}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">Payment ID</span><span className="font-mono text-xs break-all">{selectedDonation.razorpayPaymentId || selectedDonation.transactionId || "-"}</span></div>
              {selectedDonation.manualEntryNote && (
                <div className="flex justify-between gap-4"><span className="text-muted-foreground">Note</span><span className="text-right text-xs">{selectedDonation.manualEntryNote}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">Receipt</span><span>{selectedDonation.receiptNumber || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">DCC Sync</span><span>{selectedDonation.dccSyncStatus || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">WhatsApp Receipt</span><span>{selectedDonation.whatsappReceiptSentAt ? `Sent ${new Date(selectedDonation.whatsappReceiptSentAt).toLocaleString("en-IN")}` : (selectedDonation.whatsappReceiptError ? "Failed" : "Not sent")}</span></div>
              {selectedDonation.wantPrasadam && selectedDonation.prasadamAddress && (
                <div className="border-t pt-3">
                  <div className="text-sm text-muted-foreground mb-2">Maha Prasadam Delivery</div>
                  <div className="text-xs">
                    {[selectedDonation.prasadamAddress.doorNo, selectedDonation.prasadamAddress.house, selectedDonation.prasadamAddress.street, selectedDonation.prasadamAddress.area]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                  <div className="text-xs">
                    {[selectedDonation.prasadamAddress.city, selectedDonation.prasadamAddress.state].filter(Boolean).join(", ")}
                    {selectedDonation.prasadamAddress.pincode ? ` - ${selectedDonation.prasadamAddress.pincode}` : ""}
                  </div>
                </div>
              )}
              <div className="pt-3 flex flex-wrap gap-2">
                <Button onClick={async () => {
                  try {
                    const r = await authFetch(`${apiUrl}/donations/${selectedDonation._id}/resend-receipt`, { method: "POST", credentials: "include" });
                    const j = await r.json().catch(() => ({}));
                    if (r.ok) {
                      alert(j.message || "Receipt resync triggered");
                    } else {
                      // Show the actual DCC error so admin knows why it failed
                      const detail = j.error ? `\n\nDCC said: "${j.error}"` : "";
                      alert(`${j.message || "Failed to resend receipt"}${detail}`);
                    }
                  } catch (err) { console.error(err); alert("Failed"); }
                }}>Resend Receipt</Button>
                <Button variant="outline" onClick={async () => {
                  try {
                    const r = await authFetch(`${apiUrl}/donations/${selectedDonation._id}/resend-whatsapp`, { method: "POST", credentials: "include" });
                    const j = await r.json().catch(() => ({}));
                    alert(j.message || (r.ok ? "WhatsApp receipt sent" : "Failed to send WhatsApp receipt"));
                  } catch (err) { console.error(err); alert("Failed"); }
                }}>Resend WhatsApp</Button>
                <Button variant="outline" onClick={() => { navigator.clipboard.writeText(JSON.stringify(selectedDonation, null, 2)); alert("Copied"); }}>Copy JSON</Button>
              </div>
              {(selectedDonation.dccSyncStatus === "failed" || (!selectedDonation.receiptNumber && selectedDonation.status === "completed")) && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="mb-2 text-xs font-medium text-amber-800">
                    If DCC already has this transaction, find the receipt number in DCC and enter it here:
                  </p>
                  <div className="flex gap-2">
                    <input
                      id="manual-receipt-input"
                      type="text"
                      placeholder="e.g. HKMI|2026|D/VSP|5413"
                      className="flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary"
                    />
                    <Button size="sm" onClick={async () => {
                      const input = document.getElementById("manual-receipt-input") as HTMLInputElement;
                      const val = input?.value?.trim();
                      if (!val) { alert("Please enter the receipt number first."); return; }
                      try {
                        const r = await authFetch(`${apiUrl}/donations/${selectedDonation._id}/receipt-number`, {
                          method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "include",
                          body: JSON.stringify({ receiptNumber: val }),
                        });
                        const j = await r.json().catch(() => ({}));
                        alert(j.message || (r.ok ? "Receipt number saved" : "Failed to save"));
                        if (r.ok) setSelectedDonation({ ...selectedDonation, receiptNumber: val, dccSyncStatus: "synced" });
                      } catch (err) { console.error(err); alert("Failed"); }
                    }}>Save</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
