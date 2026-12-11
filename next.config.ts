import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Smaller images for browsers that support them (falls back to webp/original
  // automatically); Next negotiates via the Accept header per request.
  images: {
    formats: ["image/avif", "image/webp"],
    // 90 is used for portraits (Governance) where faces must stay crisp
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.harekrishnavizag.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "harekrishnavizag.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      // Cloudflare R2 — hkmsite-media bucket public URL
      {
        protocol: "https",
        hostname: "pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev",
        pathname: "/**",
      },
      // Cloudflare R2 — Temple Images bucket (campaigner pages)
      {
        protocol: "https",
        hostname: "pub-f62a54aab54448388c9e16334109aea9.r2.dev",
        pathname: "/**",
      },
      // Gupt Vrindavan Dham — donor privilege images
      {
        protocol: "https",
        hostname: "guptvrindavandham.org",
        pathname: "/**",
      },
      // DigitalOcean Spaces — Vaikuntham admin panel's daily darshan photo
      // uploads (bucket "appdid", region "blr1"), synced in via /darshan.
      // Update this if that bucket/region ever changes.
      {
        protocol: "https",
        hostname: "appdid.blr1.digitaloceanspaces.com",
        pathname: "/**",
      },
    ],
  },
  // Ensures per-icon tree-shaking for large barrel-export libraries so a
  // page importing 3 icons doesn't pull the whole package into its bundle.
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
  },
  // SEO: these 6 sevas now have dedicated, purpose-built pages (richer
  // content, proper metadata/H1/structured data) that fully replace their
  // old generic /donate/[slug] listing. Leaving both URLs live for the same
  // content splits search authority between two competing pages instead of
  // consolidating it onto one (keyword cannibalization) — a real-world
  // ranking penalty for exactly the queries we want these pages to win.
  // 301s here merge any existing backlinks/index signal from the old URL
  // into the new page and stop Google indexing both.
  // Language routing (public pages live under app/[lang]/, prerendered for
  // en and te). Done here rather than in a proxy.ts on purpose: on Vercel,
  // config rewrites run at the edge next to the visitor, while a Next 16
  // proxy always runs as a server function in one region (iad1, USA) — an
  // extra trans-Pacific hop on every page view from India.
  //   /x       -> /en/x, or /<code>/x when the visitor chose another language (hk_lang=<code>)
  //   /<code>/x -> served as-is (the URL Google indexes for that language)
  //   /en/x  -> 308 to /x (below, in redirects)
  // afterFiles: static files and staff pages (/admin, /donations/admin, /api)
  // match first; these apply before the [lang] dynamic route would catch /x.
  async rewrites() {
    // Every language except English has its own /<code>/ prefix (lib/i18n/config.ts).
    const CODES = ["te", "hi", "ta", "kn", "ml", "or", "bn", "mr", "gu"];
    const ALL = ["en", ...CODES].join("|");
    const chose = (code: string) => [{ type: "cookie" as const, key: "hk_lang", value: code }];
    // Keep in sync with lib/preacherRef.ts.
    const PREACHER_REF = "\\d{1,4}|[A-Za-z]{2,5}|[A-Za-z]-[A-Za-z]";
    const SEVA_PAGE = `(?!(?:${ALL}|admin|api|_next|_vercel|blogs|bhajans|centers|donate|donations|donor|events|festivals|festival|shop|track|volunteer|web-stories|payment|preacher|kartik-maas|emergency-relief|go)(?:/|$))[a-z0-9-]+`;
    const PUBLIC = `/:path((?!(?:${ALL}|admin|api|_next|_vercel|go)(?:/|$)|donations/admin(?:/|$)).+)`;
    return {
      // "/" is its own route (app/page.tsx, the English home); visitors who chose
      // another language are sent to /<code> before that route is matched.
      beforeFiles: CODES.map((code) => ({ source: "/", has: chose(code), destination: `/${code}` })),
      afterFiles: [
        // Preacher links: a seva page followed by a devotee's code or DCC id (/anna-daan-seva/ABRD, /gau-seva/1)
        // shows the same seva page; the browser keeps the full URL and the page credits the donation to that
        // devotee (components/PreacherRefCapture.tsx). Sections that have their own sub-pages are left alone.
        { source: `/:page(kartik-maas|emergency-relief)/:ref(${PREACHER_REF})`, destination: "/:page" },
        ...CODES.map((code) => ({ source: `/${code}/:page(${SEVA_PAGE})/:ref(${PREACHER_REF})`, destination: `/${code}/:page` })),
        ...CODES.map((code) => ({ source: `/:page(${SEVA_PAGE})/:ref(${PREACHER_REF})`, has: chose(code), destination: `/${code}/:page` })),
        { source: `/:page(${SEVA_PAGE})/:ref(${PREACHER_REF})`, destination: "/en/:page" },
        ...CODES.map((code) => ({ source: PUBLIC, has: chose(code), destination: `/${code}/:path` })),
        { source: PUBLIC, destination: "/en/:path" },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // One English URL per page: /en/x is the internal route only.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      { source: "/kartik-deepotsav", destination: "/kartik-maas", permanent: true },
      { source: "/donate/gau-seva", destination: "/gau-seva", permanent: true },
      { source: "/donate/anna-daan-seva", destination: "/anna-daan-seva", permanent: true },
      { source: "/donate/square-foot-seva", destination: "/sqft-seva-campaign", permanent: true },
      { source: "/donate/brick-seva", destination: "/brickseva", permanent: true },
      // Brick Seva moved from /brick-seva-campaign to /brickseva. Old links keep
      // working: their query string (utm_* and the rest) is carried over
      // unchanged, as are preacher codes after the path (/brick-seva-campaign/ABRD).
      { source: "/brick-seva-campaign/:path*", destination: "/brickseva/:path*", permanent: true },
      { source: "/:lang(te|hi|ta|kn|ml|or|bn|mr|gu)/brick-seva-campaign/:path*", destination: "/:lang/brickseva/:path*", permanent: true },
      { source: "/donate/gita-daan", destination: "/gita-daan", permanent: true },
      { source: "/donate/gita-daan-seva", destination: "/gita-daan", permanent: true },
      { source: "/gita-daan-seva", destination: "/gita-daan", permanent: true },
      { source: "/donate/vastra-seva", destination: "/alankara-vastra-seva", permanent: true },
      // Old addresses that Google still crawls (they were 404 in Search Console).
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/festivals", destination: "/festival", permanent: true },
      // Old site addresses still in Google (they 404 now).
      { source: "/sevas", destination: "/donate", permanent: true },
      { source: "/sevas/:path*", destination: "/donate", permanent: true },
      { source: "/aboutfounder", destination: "/founder", permanent: true },
      // The Vaikuntham page was retired; the temple page covers it.
      { source: "/vaikuntham", destination: "/iskcon-vizag-temple", permanent: true },
      { source: "/:lang(te|hi|ta|kn|ml|or|bn|mr|gu)/vaikuntham", destination: "/:lang/iskcon-vizag-temple", permanent: true },
      { source: "/about-founder", destination: "/founder", permanent: true },
      // Non-Hare-Krishna-Movement ISKCON temples were taken off the temples guide.
      { source: "/temples/:slug(iskcon-mayapur-chandrodaya-mandir|iskcon-vrindavan-krishna-balaram-mandir|iskcon-juhu-radha-rasabihari-mumbai|iskcon-delhi-radha-parthasarathi)", destination: "/temples", permanent: true },
      { source: "/:lang(te|hi|ta|kn|ml|or|bn|mr|gu)/temples/:slug(iskcon-mayapur-chandrodaya-mandir|iskcon-vrindavan-krishna-balaram-mandir|iskcon-juhu-radha-rasabihari-mumbai|iskcon-delhi-radha-parthasarathi)", destination: "/:lang/temples", permanent: true },
    ];
  },
};

export default nextConfig;
