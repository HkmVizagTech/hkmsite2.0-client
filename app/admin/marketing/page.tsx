"use client";

import { useState } from "react";
import UtmBuilderTab from "@/app/donations/admin/UtmBuilderTab";

// UTM Builder for the digital marketing role (full admins can open it too).
// The two scopes stay separate, as in the two donation admins: links for the
// website's pages, and links for the standalone /donations page.
// For the marketing role the server lists only social / Meta links and the
// links this person made, so no overall donation figures are shown.
export default function MarketingUtmPage() {
  const [scope, setScope] = useState<"site" | "donations-page">("site");
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">UTM Links</h1>
        <p className="text-sm text-muted-foreground">Make campaign links and see how your social media links perform.</p>
      </div>
      <div className="flex gap-2 text-sm">
        {([["site", "Website pages"], ["donations-page", "/donations page"]] as const).map(([v, label]) => (
          <button
            key={v}
            onClick={() => setScope(v)}
            className={`rounded-full border px-4 py-1.5 font-medium ${scope === v ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <UtmBuilderTab key={scope} scope={scope} />
    </div>
  );
}
