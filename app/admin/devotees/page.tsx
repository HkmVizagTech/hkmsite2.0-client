"use client";

// Admin pages must never be statically cached at the CDN edge — they show
// live, admin-managed data and a stale cached shell can end up referencing
// an old JS bundle indefinitely.
export const dynamic = "force-dynamic";

import { authFetch } from "@/lib/authClient";

import { useEffect, useState, useCallback } from "react";
import { StatCard, StatGrid } from "@/components/admin/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Users, Mail, Phone, MapPin, Eye, Download, Crown, UserPlus, X, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") || "http://localhost:8080";

interface Devotee {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  donations: number;
  totalAmount: number;
  firstDonation: string;
  lastDonation: string;
  status: "active" | "patron" | "new";
  // The temple devotee whose DCC id was sent as "enrolledBy" with this donor's latest donation (whose donor this is)
  devoteeId?: number;
  devoteeCode?: string;
  devoteeName?: string;
}

type Summary = { donors: number; amount: number; donations: number; patrons: number; newDonors: number };

type DevoteeFilter = { key: string; code: string; id: number; name: string; donors: number };

/** "ABRD" for a devotee on the temple list; "ID 36" when that devotee has no code on the list yet. */
function DevoteeCell({ d }: { d: Devotee }) {
  if (d.devoteeId == null) return <span className="text-muted-foreground">—</span>;
  const label = d.devoteeCode || `ID ${d.devoteeId}`;
  return (
    <div className="flex flex-col items-start gap-0.5" title={`DCC enrolledBy id ${d.devoteeId}${d.devoteeName ? ` · ${d.devoteeName}` : ""}`}>
      <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${d.devoteeCode ? "bg-[#007AFF]/10 text-[#0A6CDC]" : "bg-black/[0.06] text-muted-foreground"}`}>
        {label}
      </span>
      {d.devoteeName && <span className="max-w-[150px] truncate text-xs text-muted-foreground">{d.devoteeName}</span>}
    </div>
  );
}

export default function AdminDevotees() {
  const [devotees, setDevotees] = useState<Devotee[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [devoteeFilter, setDevoteeFilter] = useState("all");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [devoteeOptions, setDevoteeOptions] = useState<DevoteeFilter[]>([]);
  const [selectedDevotee, setSelectedDevotee] = useState<Devotee | null>(null);

  const fetchDevotees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (devoteeFilter !== "all") params.set("devotee", devoteeFilter);
      params.set("limit", "200");
      const res = await authFetch(`${API_URL}/devotees?${params.toString()}`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setDevotees(data.devotees || []);
        setTotal(data.total || 0);
        setDevoteeOptions(data.devoteeFilters || []);
        setSummary(data.summary || null);
      }
    } catch {}
    setLoading(false);
  }, [search, statusFilter, devoteeFilter]);

  useEffect(() => {
    const t = setTimeout(fetchDevotees, 300); // debounce search
    return () => clearTimeout(t);
  }, [fetchDevotees]);

  const handleExport = () => {
    const rows = [
      ["Name", "Email", "Phone", "City", "Devotee code", "Devotee", "DCC id", "Donations", "Total Amount", "Status", "First Donation"],
      ...devotees.map((d) => [
        d.name, d.email || "", d.phone || "", d.city || "",
        d.devoteeCode || "", d.devoteeName || "", d.devoteeId != null ? String(d.devoteeId) : "",
        String(d.donations), String(d.totalAmount), d.status,
        new Date(d.firstDonation).toLocaleDateString("en-IN"),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `donors-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Totals for everything the filters match (the server adds them up, so they cover every page, not just the rows shown).
  const patrons = summary?.patrons ?? devotees.filter((d) => d.status === "patron").length;
  const newThisMonth = summary?.newDonors ?? devotees.filter((d) => d.status === "new").length;
  const totalAmount = summary?.amount ?? devotees.reduce((t, d) => t + d.totalAmount, 0);
  const filtersOn = !!(search || statusFilter !== "all" || devoteeFilter !== "all");
  const filterLabel = [
    devoteeFilter !== "all" ? devoteeOptions.find((o) => o.key === devoteeFilter)?.code || devoteeFilter : "",
    statusFilter !== "all" ? statusFilter : "",
    search ? `"${search}"` : "",
  ].filter(Boolean).join(" · ");

  const initials = (name: string) => name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Donors</h1>
          <p className="text-muted-foreground">
            Real donors aggregated from completed donations — there's no separate registration; a donor is anyone who has donated.
          </p>
        </div>
        <Button onClick={handleExport} disabled={devotees.length === 0} className="gap-2 bg-transparent border border-border text-foreground hover:bg-muted">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <StatGrid cols={4}>
        <StatCard label={filtersOn ? "Donors (filtered)" : "Total Donors"} value={total} icon={Users} tone="blue" sub={filtersOn ? filterLabel : undefined} />
        <StatCard
          label={filtersOn ? "Amount (filtered)" : "Total Amount"}
          value={`₹${totalAmount.toLocaleString("en-IN")}`}
          icon={IndianRupee}
          tone="green"
          sub={`${(summary?.donations ?? 0).toLocaleString("en-IN")} donation${summary?.donations === 1 ? "" : "s"} by these donors`}
        />
        <StatCard label="Patrons" value={patrons} icon={Crown} tone="orange" sub="₹1,00,000 and above" />
        <StatCard label="New (Last 30 Days)" value={newThisMonth} icon={UserPlus} tone="teal" />
      </StatGrid>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name, email, phone or devotee code" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="patron">Patron</option>
          <option value="new">New</option>
        </select>
        <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={devoteeFilter} onChange={(e) => setDevoteeFilter(e.target.value)} title="Whose donors">
          <option value="all">All devotees</option>
          {devoteeOptions.map((o) => (
            <option key={o.key} value={o.key}>
              {(o.code || `ID ${o.id}`)}{o.name ? ` · ${o.name}` : ""} ({o.donors})
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Loading…</p>
          ) : devotees.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No donors yet — this fills in automatically as donations complete.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-left font-medium">Contact</th>
                    <th className="px-4 py-3 text-left font-medium" title="The devotee whose DCC id is sent with this donor's donations">Devotee code</th>
                    <th className="px-4 py-3 text-left font-medium">City</th>
                    <th className="px-4 py-3 text-left font-medium">Donations</th>
                    <th className="px-4 py-3 text-left font-medium">Total</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {devotees.map((d) => (
                    <tr key={d._id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                            {initials(d.name || "?")}
                          </div>
                          <div>
                            <div className="font-medium">{d.name}</div>
                            <div className="text-xs text-muted-foreground">
                              Joined {new Date(d.firstDonation).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-0.5 text-xs">
                          {d.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {d.email}</span>}
                          {d.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {d.phone}</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3"><DevoteeCell d={d} /></td>
                      <td className="px-4 py-3">
                        {d.city ? <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {d.city}</span> : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-4 py-3">{d.donations}</td>
                      <td className="px-4 py-3 font-semibold">₹{d.totalAmount.toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <Badge className={
                          d.status === "patron" ? "bg-amber-100 text-amber-700" :
                          d.status === "new" ? "bg-blue-100 text-blue-700" :
                          "bg-green-100 text-green-700"
                        }>
                          {d.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Button className="p-2 h-auto bg-transparent border border-border text-foreground hover:bg-muted" onClick={() => setSelectedDevotee(d)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedDevotee && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setSelectedDevotee(null)}>
          <div className="w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 px-6 pt-6">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#5AC8FA] to-[#007AFF] text-lg font-semibold text-white shadow-sm">
                  {initials(selectedDevotee.name || "?")}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold leading-tight">{selectedDevotee.name}</h2>
                  <Badge className="mt-1 capitalize">{selectedDevotee.status}</Badge>
                </div>
              </div>
              <button
                onClick={() => setSelectedDevotee(null)}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.07] text-muted-foreground transition-colors hover:bg-black/[0.12] hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="ios-detail-list">
                <div className="ios-detail-row"><span>Email</span><span>{selectedDevotee.email || "—"}</span></div>
                <div className="ios-detail-row"><span>Phone</span><span>{selectedDevotee.phone || "—"}</span></div>
                <div className="ios-detail-row"><span>City</span><span>{selectedDevotee.city || "—"}</span></div>
                <div className="ios-detail-row"><span>Devotee code</span><span>{selectedDevotee.devoteeCode || (selectedDevotee.devoteeId != null ? `ID ${selectedDevotee.devoteeId}` : "—")}</span></div>
                <div className="ios-detail-row"><span>Devotee</span><span>{selectedDevotee.devoteeName || "—"}</span></div>
                <div className="ios-detail-row"><span>DCC id sent</span><span>{selectedDevotee.devoteeId ?? "—"}</span></div>
                <div className="ios-detail-row"><span>First donation</span><span>{new Date(selectedDevotee.firstDonation).toLocaleDateString("en-IN")}</span></div>
                <div className="ios-detail-row"><span>Last donation</span><span>{new Date(selectedDevotee.lastDonation).toLocaleDateString("en-IN")}</span></div>
                <div className="ios-detail-row"><span>Total donations</span><span>{selectedDevotee.donations}</span></div>
                <div className="ios-detail-row"><span>Total amount</span><span className="font-semibold">₹{selectedDevotee.totalAmount.toLocaleString("en-IN")}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
