"use client";

// The Meta Pixel base code, written into the page's HTML itself (so it shows
// in View Page Source and Meta's "check installation" can find it), then a
// PageView on every client-side route change (Next's App Router doesn't do a
// full page reload on navigation, so the pixel's automatic first PageView
// would otherwise be the only one). No-op if NEXT_PUBLIC_META_PIXEL_ID isn't set.

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { META_PIXEL_ID, trackPageView } from "@/lib/metaPixel";

// Staff and internal pages: the admin panel, the /donations admin, and the
// preacher and devotee portals. No pixel there, so staff visits stay out of
// the Meta ads data.
const INTERNAL_PAGE = /^\/(admin|donations\/admin|preacher|devotee)(\/|$)/;

// Meta's standard base code, unchanged apart from the pixel ID.
const BASE_CODE = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

export default function MetaPixel() {
  const pathname = usePathname();
  const firstPage = useRef(true);
  const internal = INTERNAL_PAGE.test(pathname || "");

  useEffect(() => {
    if (!META_PIXEL_ID || internal) return;
    // Arrived from a staff page (no pixel in that HTML): add the base code now; it sends this page's PageView.
    if (!(window as unknown as { fbq?: unknown }).fbq) {
      const s = document.createElement("script");
      s.id = "meta-pixel-base-late";
      s.text = BASE_CODE;
      document.head.appendChild(s);
      firstPage.current = false;
      return;
    }
    // The first page's PageView was sent by the base code in the HTML; don't count it twice.
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    trackPageView();
  }, [pathname, internal]);

  if (!META_PIXEL_ID || internal) return null;

  return (
    <>
      <script id="meta-pixel-base" dangerouslySetInnerHTML={{ __html: BASE_CODE }} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
