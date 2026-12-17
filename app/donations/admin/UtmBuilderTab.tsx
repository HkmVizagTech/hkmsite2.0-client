"use client";

// UTM Builder — generates trackable donation links. Pick a known donation
// page (or enter a custom URL), fill in campaign params, and get a ready-to-
// share link whose UTM values flow straight into the donation record via the
// shared useAttribution hook. The values here match exactly what lib/tracking.ts
// reads on landing (utm_source / utm_medium / utm_campaign / utm_content / utm_term).

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, Link2, Loader2, RotateCcw, Scissors, Trash2 } from "lucide-react";
import { sevas, getSevaHref } from "@/lib/sevaConfig";
import { authFetch } from "@/lib/authClient";
import { toast } from "@/hooks/use-toast";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.harekrishnavizag.org").replace(/\/+$/, "");
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") || "http://localhost:8080";

interface ShortLink { _id: string; code: string; path: string; label?: string; clicks: number; createdAt: string }
// A saved UTM link (GET /utm-links): every link made here, with its short link, clicks and the donations it brought.
interface UtmLink {
  _id: string;
  // saved: made in this builder · short-link: a short link made before links were saved · seen: found on donations,
  // made outside the builder (Meta Ads, WhatsApp tools...)
  origin: "saved" | "short-link" | "seen";
  path: string;
  page: string;
  source: string; medium: string; campaign: string; content: string; term: string;
  shortCode: string;
  clicks: number | null;
  createdAt: string;
  createdByName: string;
  canDelete?: boolean;
  started: number;
  donations: number;
  amount: number;
}

const ORIGIN_LABEL: Record<UtmLink["origin"], string> = { saved: "Builder", "short-link": "Short link", seen: "Ads / other" };
type OriginFilter = "all" | "builder" | "seen";
// The link for a UTM found on donations: its page with the same UTM values.
const rebuild = (l: { page: string; source: string; medium: string; campaign: string; content: string; term: string }) => {
  const q = new URLSearchParams();
  for (const k of ["source", "medium", "campaign", "content", "term"] as const) if (l[k]) q.set(`utm_${k}`, l[k]);
  return `${SITE}${l.page || "/"}?${q.toString()}`;
};
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const shortUrl = (code: string) => `${SITE}/go/${code}`;
// "/kartik-purnima?utm_campaign=x" -> "/kartik-purnima · x"
const describe = (path: string) => {
  const [page, query = ""] = path.split("?");
  const campaign = new URLSearchParams(query).get("utm_campaign");
  return campaign ? `${page} · ${campaign}` : page;
};

// Known donation entry points across the whole site. Value is the path.
const KNOWN_PAGES: { label: string; path: string }[] = [
  { label: "Donations page", path: "/donations" },
  { label: "Subhojanam (Annadana)", path: "/subhojanam" },
  { label: "Square Foot Seva Campaign", path: "/sqft-seva-campaign" },
  { label: "Brick Seva Campaign", path: "/brickseva" },
  { label: "Special Occasion", path: "/special-occasion" },
  { label: "Janmashtami", path: "/janmashtami" },
  { label: "Ekadashi Seva", path: "/ekadashi" },
  { label: "Vaikuntha Ekadashi", path: "/vaikuntha-ekadashi" },
  { label: "Vastra & Alankara Seva", path: "/alankara-vastra-seva" },
  // Per-seva donate pages, pulled live from sevaConfig
  ...sevas.map((s) => ({ label: `Donate — ${s.title}`, path: getSevaHref(s) })),
];

// Common presets to keep source/medium consistent across the team.
const SOURCE_PRESETS = ["facebook", "instagram", "whatsapp", "google", "youtube", "email", "sms", "telegram"];
const MEDIUM_PRESETS = ["social", "cpc", "organic", "broadcast", "banner", "bio", "referral"];

const isDonationsPage = (path: string) => /^\/donations(\/|\?|$)/.test(path);

/**
 * scope "site" (/admin/donations): every page except the standalone /donations page.
 * scope "donations-page" (/donations/admin): the /donations page only.
 * The two are kept apart: each admin only sees the links made in it and the UTMs on its own donations.
 */
export default function UtmBuilderTab({ scope = "site" }: { scope?: "site" | "donations-page" }) {
  const pages = useMemo(
    () => KNOWN_PAGES.filter((p) => (scope === "donations-page") === isDonationsPage(p.path)),
    [scope]
  );
  const [useCustom, setUseCustom] = useState(false);
  const [pagePath, setPagePath] = useState(pages[0]?.path || "/");
  const [customUrl, setCustomUrl] = useState("");
  const [source, setSource] = useState("");
  const [medium, setMedium] = useState("");
  const [campaign, setCampaign] = useState("");
  const [content, setContent] = useState("");
  const [term, setTerm] = useState("");
  const [copied, setCopied] = useState(false);

  // short links
  const [shortCode, setShortCode] = useState("");
  const [shortBusy, setShortBusy] = useState(false);
  const [shortMade, setShortMade] = useState<ShortLink | null>(null);
  const [shortCopied, setShortCopied] = useState<string | null>(null);
  const [links, setLinks] = useState<UtmLink[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  // true for the marketing role: the server sends only social / Meta links and the links this person made
  const [limited, setLimited] = useState(false);
  const [linkSearch, setLinkSearch] = useState("");
  const [originFilter, setOriginFilter] = useState<OriginFilter>("all");

  const loadLinks = useCallback(async () => {
    try {
      const res = await authFetch(`${API_URL}/utm-links?scope=${scope}`);
      const data = await res.json();
      if (res.ok) { setLinks(data.items || []); setLimited(!!data.limited); }
    } catch {}
    setLinksLoading(false);
  }, [scope]);
  useEffect(() => { loadLinks(); }, [loadLinks]);

  // Every link made here is saved (once; making it again only refreshes it), so it shows in the list below.
  const saveLink = useCallback(async (url: string, shortCode?: string) => {
    try {
      await authFetch(`${API_URL}/utm-links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, shortCode, admin: scope }),
      });
      loadLinks();
    } catch {}
  }, [loadLinks, scope]);

  const shownLinks = useMemo(() => {
    const q = linkSearch.trim().toLowerCase();
    return links.filter((l) => {
      if (originFilter === "builder" && l.origin === "seen") return false;
      if (originFilter === "seen" && l.origin !== "seen") return false;
      if (!q) return true;
      return [l.page, l.source, l.medium, l.campaign, l.content, l.term, l.shortCode, l.createdByName].some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [links, linkSearch, originFilter]);
  const originCount = (f: OriginFilter) =>
    f === "all" ? links.length : links.filter((l) => (f === "seen" ? l.origin === "seen" : l.origin !== "seen")).length;

  const baseUrl = useMemo(() => {
    if (useCustom) return customUrl.trim();
    return `${SITE}${pagePath}`;
  }, [useCustom, customUrl, pagePath]);

  const generatedUrl = useMemo(() => {
    if (!baseUrl) return "";
    let root = baseUrl;
    let existingQuery = "";
    try {
      // Preserve any existing query on a custom URL
      const u = new URL(baseUrl.includes("://") ? baseUrl : `https://${baseUrl}`);
      root = `${u.origin}${u.pathname}`;
      existingQuery = u.search.replace(/^\?/, "");
    } catch {
      // Not a full URL yet; use as-is
    }

    const params = new URLSearchParams(existingQuery);
    if (source.trim()) params.set("utm_source", source.trim());
    if (medium.trim()) params.set("utm_medium", medium.trim());
    if (campaign.trim()) params.set("utm_campaign", campaign.trim());
    if (content.trim()) params.set("utm_content", content.trim());
    if (term.trim()) params.set("utm_term", term.trim());

    const qs = params.toString();
    return qs ? `${root}?${qs}` : root;
  }, [baseUrl, source, medium, campaign, content, term]);

  const canGenerate = baseUrl && source.trim() && campaign.trim();

  const copy = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
    if (canGenerate) saveLink(generatedUrl);
  };

  const reset = () => {
    setSource(""); setMedium(""); setCampaign(""); setContent(""); setTerm("");
    setCopied(false); setShortCode(""); setShortMade(null);
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setShortCopied(key);
      setTimeout(() => setShortCopied((k) => (k === key ? null : k)), 1800);
    } catch {}
  };

  const makeShort = async () => {
    if (!generatedUrl || !canGenerate) return;
    setShortBusy(true);
    try {
      const res = await authFetch(`${API_URL}/short-links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: generatedUrl, code: shortCode.trim(), label: campaign.trim(), admin: scope }),
      });
      const data = await res.json();
      if (res.ok) {
        setShortMade(data.link);
        setShortCode("");
        saveLink(generatedUrl, data.link.code);
        copyText(shortUrl(data.link.code), "made");
      } else toast({ title: "Couldn't make the short link", description: data.message, variant: "destructive" });
    } catch (e: any) {
      toast({ title: "Network error", description: e.message, variant: "destructive" });
    }
    setShortBusy(false);
  };

  // Removes the link from the list. A short link made before links were saved here is the list entry itself,
  // so removing it deletes the short link (anyone who has it then lands on the home page).
  const removeLink = async (l: UtmLink) => {
    if (l.origin === "seen") return;
    const isShortOnly = l.origin === "short-link";
    const msg = isShortOnly
      ? `Delete the short link /go/${l.shortCode}? Anyone who already has it will land on the home page.`
      : `Remove this link from the list?${l.shortCode ? ` Its short link /go/${l.shortCode} keeps working.` : ""}`;
    if (!confirm(msg)) return;
    const res = await authFetch(`${API_URL}/${isShortOnly ? "short-links" : "utm-links"}/${l._id}`, { method: "DELETE" });
    if (res.ok) { toast({ title: isShortOnly ? "Short link deleted" : "Removed from the list" }); loadLinks(); }
    else toast({ title: "Couldn't delete", variant: "destructive" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Link2 className="w-5 h-5" /> UTM Link Builder
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Build trackable links for ads, WhatsApp broadcasts, and posts. Every donation from this link
          is tagged with its campaign, source, and origin page automatically.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-5">
          {/* Destination */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Destination page</label>
            <div className="flex gap-2 mb-2">
              <Button
                type="button"
                onClick={() => setUseCustom(false)}
                className={!useCustom ? "" : "bg-transparent border border-border text-foreground hover:bg-muted"}
              >
                Known page
              </Button>
              <Button
                type="button"
                onClick={() => setUseCustom(true)}
                className={useCustom ? "" : "bg-transparent border border-border text-foreground hover:bg-muted"}
              >
                Custom URL
              </Button>
            </div>

            {!useCustom ? (
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={pagePath}
                onChange={(e) => setPagePath(e.target.value)}
              >
                {pages.map((p) => (
                  <option key={p.path} value={p.path}>{p.label} — {p.path}</option>
                ))}
              </select>
            ) : (
              <Input
                placeholder="https://www.harekrishnavizag.org/your-page"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
            )}
          </div>

          {/* UTM fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Source <span className="text-red-500">*</span>
                <span className="text-xs text-muted-foreground font-normal"> — where the link lives</span>
              </label>
              <Input list="src-presets" placeholder="facebook" value={source} onChange={(e) => setSource(e.target.value)} />
              <datalist id="src-presets">{SOURCE_PRESETS.map((s) => <option key={s} value={s} />)}</datalist>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Medium
                <span className="text-xs text-muted-foreground font-normal"> — type of traffic</span>
              </label>
              <Input list="med-presets" placeholder="social" value={medium} onChange={(e) => setMedium(e.target.value)} />
              <datalist id="med-presets">{MEDIUM_PRESETS.map((m) => <option key={m} value={m} />)}</datalist>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Campaign <span className="text-red-500">*</span>
                <span className="text-xs text-muted-foreground font-normal"> — the specific push</span>
              </label>
              <Input placeholder="nirjala_ekadashi_2026" value={campaign} onChange={(e) => setCampaign(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Content
                <span className="text-xs text-muted-foreground font-normal"> — which creative / A-B</span>
              </label>
              <Input placeholder="reel_v2" value={content} onChange={(e) => setContent(e.target.value)} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium">
                Term
                <span className="text-xs text-muted-foreground font-normal"> — keyword (for paid search)</span>
              </label>
              <Input placeholder="donate for annadana" value={term} onChange={(e) => setTerm(e.target.value)} />
            </div>
          </div>

          {/* Output */}
          <div className="space-y-2 border-t pt-4">
            <label className="text-sm font-medium">Generated link</label>
            <div className="rounded-lg bg-muted p-3 text-sm font-mono break-all min-h-[3rem] flex items-center">
              {generatedUrl || <span className="text-muted-foreground font-sans">Fill in Source and Campaign to generate a link…</span>}
            </div>
            <div className="flex gap-2">
              <Button onClick={copy} disabled={!canGenerate} className="gap-2">
                {copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy link</>}
              </Button>
              <Button onClick={reset} className="gap-2 bg-transparent border border-border text-foreground hover:bg-muted">
                <RotateCcw className="w-4 h-4" /> Clear fields
              </Button>
            </div>
            {!canGenerate && (baseUrl) && (
              <p className="text-xs text-amber-600">Source and Campaign are required for a meaningful trackable link.</p>
            )}
          </div>

          {/* Short link */}
          <div className="space-y-2 border-t pt-4">
            <label className="text-sm font-medium flex items-center gap-1.5"><Scissors className="w-4 h-4" /> Short link</label>
            <p className="text-xs text-muted-foreground">
              Share a short address instead of the long one. When someone opens it, the page loads with the full UTM link in the address bar, so tracking works exactly the same.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-md border border-input bg-background text-sm">
                <span className="pl-3 text-muted-foreground whitespace-nowrap">{SITE.replace(/^https?:\/\//, "")}/go/</span>
                <input
                  className="h-10 w-40 bg-transparent px-1 outline-none"
                  placeholder="kp-flaxxa (optional)"
                  value={shortCode}
                  onChange={(e) => setShortCode(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  maxLength={40}
                />
              </div>
              <Button onClick={makeShort} disabled={!canGenerate || shortBusy} className="gap-2">
                {shortBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scissors className="w-4 h-4" />} Make short link
              </Button>
            </div>
            {shortMade && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm">
                <span className="font-mono font-semibold text-green-800 break-all">{shortUrl(shortMade.code)}</span>
                <Button size="sm" onClick={() => copyText(shortUrl(shortMade.code), "made")} className="gap-1.5">
                  {shortCopied === "made" ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy</>}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-medium">All UTM links</p>
              <p className="text-xs text-muted-foreground">
                {scope === "donations-page" ? "For the /donations page only. " : "For every page except the /donations page. "}
                {limited
                  ? "Social media links (Meta / Facebook / Instagram…) and the links you made, newest first."
                  : "Links made here, plus every UTM that came in from elsewhere (Meta Ads, WhatsApp tools…), newest first."}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                {([["all", "All"], ["builder", "Made here"], ["seen", "Ads / other"]] as [OriginFilter, string][]).map(([f, label]) => (
                  <button
                    key={f}
                    onClick={() => setOriginFilter(f)}
                    className={`rounded-full border px-2.5 py-1 font-medium ${originFilter === f ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {label} ({originCount(f)})
                  </button>
                ))}
              </div>
            </div>
            <Input
              className="h-9 w-full sm:w-64"
              placeholder="Search page, source, campaign…"
              value={linkSearch}
              onChange={(e) => setLinkSearch(e.target.value)}
            />
          </div>
          {linksLoading ? (
            <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</p>
          ) : links.length === 0 ? (
            <p className="text-sm text-muted-foreground">No UTM links yet. Build one above and press “Copy link” or “Make short link”.</p>
          ) : shownLinks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No link matches “{linkSearch}”.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 pr-3">Created</th>
                    <th className="py-2 pr-3">Page</th>
                    <th className="py-2 pr-3">Source / Medium</th>
                    <th className="py-2 pr-3">Campaign</th>
                    <th className="py-2 pr-3">Created by</th>
                    <th className="py-2 pr-3">Short link</th>
                    <th className="py-2 pr-3 text-right">Opened</th>
                    <th className="py-2 pr-3 text-right" title="Donations started with this link, paid or not">Started</th>
                    <th className="py-2 pr-3 text-right">Donations</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {shownLinks.map((l) => (
                    <tr key={l._id} className="border-b last:border-0 align-top">
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {day(l.createdAt)}
                        <div className="text-xs text-muted-foreground">
                          {ORIGIN_LABEL[l.origin]}{l.createdByName ? ` · ${l.createdByName}` : ""}
                        </div>
                      </td>
                      <td className="py-2 pr-3 font-mono text-xs break-all" title={l.path ? `${SITE}${l.path}` : undefined}>{l.page || "—"}</td>
                      <td className="py-2 pr-3">
                        {l.source}
                        {l.medium && <span className="text-muted-foreground"> / {l.medium}</span>}
                      </td>
                      <td className="py-2 pr-3 break-all">
                        {l.campaign}
                        {(l.content || l.term) && (
                          <div className="text-xs text-muted-foreground">{[l.content, l.term].filter(Boolean).join(" · ")}</div>
                        )}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {l.createdByName ? (
                          l.createdByName
                        ) : l.origin === "seen" ? (
                          <span className="text-xs text-muted-foreground" title="Found on donations; made outside this builder (Meta Ads, WhatsApp tools, other teams)">Outside the builder (ads / other)</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-2 pr-3 font-mono text-xs whitespace-nowrap">{l.shortCode ? `/go/${l.shortCode}` : "—"}</td>
                      <td className="py-2 pr-3 text-right">{l.clicks == null ? "—" : l.clicks}</td>
                      <td className="py-2 pr-3 text-right">{l.started}</td>
                      <td className="py-2 pr-3 text-right whitespace-nowrap">
                        {l.donations > 0 ? (
                          <>
                            <div className="font-semibold">{inr(l.amount)}</div>
                            <div className="text-xs text-muted-foreground">{l.donations} donation{l.donations === 1 ? "" : "s"}</div>
                          </>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="py-2 text-right whitespace-nowrap">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyText(l.shortCode ? shortUrl(l.shortCode) : l.path ? `${SITE}${l.path}` : rebuild(l), l._id)}
                          className="gap-1.5"
                          title={l.shortCode ? "Copy the short link" : "Copy the full link"}
                        >
                          {shortCopied === l._id ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy</>}
                        </Button>
                        {l.origin !== "seen" && l.canDelete !== false && (
                          <Button size="sm" variant="ghost" onClick={() => removeLink(l)} aria-label="Delete link"><Trash2 className="w-4 h-4" /></Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 text-sm text-muted-foreground space-y-2">
          <p className="font-medium text-foreground">Naming tips for clean reports</p>
          <p>Keep values lowercase with underscores (e.g. <code className="text-foreground">nirjala_ekadashi_2026</code>), not spaces. Reuse the same <b>campaign</b> name across every link for one push so the UTM Campaigns report groups them together. Once a donor lands, the values are stored for their whole session — even if they navigate to another page before donating.</p>
        </CardContent>
      </Card>
    </div>
  );
}
