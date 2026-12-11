"use client";

import { useState } from "react";
import UtmBuilderTab from "@/app/donations/admin/UtmBuilderTab";
import SiteUtmAnalyticsTab from "@/app/admin/donations/SiteUtmAnalyticsTab";

// UTM Links and UTM Analytics for the digital marketing role (full admins can open it too).
// Website pages only for now: links for the standalone /donations page are left out here.
// For the marketing role the server sends only social-media (Meta / Facebook / Instagram…)
// UTMs and the links this person made, so no overall donation figures are shown.
const VIEWS = [
  { value: "links", label: "UTM Links" },
  { value: "analytics", label: "UTM Analytics" },
] as const;

export default function MarketingUtmPage() {
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("links");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Marketing</h1>
        <p className="text-sm text-muted-foreground">Make campaign links and see how your social media links perform.</p>
      </div>
      <div role="tablist" className="inline-flex rounded-[12px] bg-black/[0.06] p-1">
        {VIEWS.map((v) => (
          <button
            key={v.value}
            role="tab"
            aria-selected={view === v.value}
            data-state={view === v.value ? "active" : "inactive"}
            onClick={() => setView(v.value)}
            className={`rounded-[9px] px-5 py-2.5 text-[15px] font-medium transition-all ${
              view === v.value ? "bg-white text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.12)]" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {view === "links" ? <UtmBuilderTab scope="site" /> : <SiteUtmAnalyticsTab />}
    </div>
  );
}
