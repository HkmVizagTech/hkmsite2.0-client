"use client";

import UtmBuilderTab from "@/app/donations/admin/UtmBuilderTab";

// UTM Builder for the digital marketing role (full admins can open it too).
// Website pages only for now: links for the standalone /donations page are
// left out here. For the marketing role the server lists only social / Meta
// links and the links this person made, so no overall donation figures show.
export default function MarketingUtmPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">UTM Links</h1>
        <p className="text-sm text-muted-foreground">Make campaign links and see how your social media links perform.</p>
      </div>
      <UtmBuilderTab scope="site" />
    </div>
  );
}
