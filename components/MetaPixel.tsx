"use client";

// Injects the Meta Pixel base snippet once, then fires a PageView on every
// client-side route change (Next's App Router doesn't do a full page reload
// on navigation, so the pixel's automatic first PageView would otherwise be
// the only one). No-op if NEXT_PUBLIC_META_PIXEL_ID isn't set.

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { META_PIXEL_ID, trackPageView } from "@/lib/metaPixel";

// Staff and internal pages: the admin panel, the /donations admin, and the
// preacher and devotee portals. No pixel there, so staff visits stay out of
// the Meta ads data.
const INTERNAL_PAGE = /^\/(admin|donations\/admin|preacher|devotee)(\/|$)/;

export default function MetaPixel() {
  const pathname = usePathname();
  const firstPage = useRef(true);
  const internal = INTERNAL_PAGE.test(pathname || "");

  // Fire PageView on route change. The first page's PageView comes from the
  // base snippet below, so it is skipped here to avoid counting it twice.
  useEffect(() => {
    if (!META_PIXEL_ID || internal) return;
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    trackPageView();
  }, [pathname, internal]);

  if (!META_PIXEL_ID || internal) return null;

  return (
    <>
      <Script id="meta-pixel-base" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
          fbq('track', 'PageView');
        `}
      </Script>
      <noscript>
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
