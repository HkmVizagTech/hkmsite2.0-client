import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { COUNCIL } from "@/lib/governance";
import { ACHARYAS } from "@/lib/acharyas";
import { OWN_TEMPLE_SLUG, TEMPLES } from "@/lib/templesData";
import { CENTERS } from "@/lib/centers";
import { WEB_STORIES } from "@/lib/webStories";
import { localizedPath, OTHER_LOCALES, pageLanguages } from "@/lib/i18n/routing";
import { LANGUAGES } from "@/lib/i18n/config";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") || "http://localhost:8080";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/iskcon-vizag-temple`, changeFrequency: "monthly", priority: 0.95 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/centers`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/founder`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/leadership`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/governance`, changeFrequency: "monthly", priority: 0.6 },
    ...COUNCIL.map((m) => ({ url: `${SITE_URL}/governance/${m.slug}`, changeFrequency: "yearly" as const, priority: 0.4 })),
    { url: `${SITE_URL}/acharyas`, changeFrequency: "monthly", priority: 0.6 },
    ...ACHARYAS.map((a) => ({ url: `${SITE_URL}/acharyas/${a.slug}`, changeFrequency: "yearly" as const, priority: 0.5 })),
    { url: `${SITE_URL}/temples`, changeFrequency: "monthly", priority: 0.6 },
    ...TEMPLES.filter((t) => t.slug !== OWN_TEMPLE_SLUG).map((t) => ({ url: `${SITE_URL}/temples/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    { url: `${SITE_URL}/gallery`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/events`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/blogs`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/bhajans`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/daily-schedule`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/subhojanam`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/csr`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/anna-daan-seva`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/gau-seva`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/sqft-seva-campaign`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/understand-gita`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/bhagavad-gita`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/gita-daan`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/alankara-vastra-seva`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/brickseva`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/patron`, changeFrequency: "monthly", priority: 0.8 },
    // Festival & occasion seva pages
    { url: `${SITE_URL}/pitru-paksha`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/govardhan-puja`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/kartik-maas`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/kartik-purnima`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/emergency-relief`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/diwali`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/srila-prabhupada`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/vaikuntha-ekadashi`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/vijayadashami`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/ekadashi`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/radhashtami`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/chaturmas`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/special-occasion`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/donations`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/janmashtami`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms-and-conditions`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/refund-policy`, changeFrequency: "yearly", priority: 0.2 },
    // Shop & giving paths that search users actually land on.
    { url: `${SITE_URL}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/donate`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/vaishnav-calendar`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/festival`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/volunteer`, changeFrequency: "monthly", priority: 0.6 },
  ];

  // Dynamic: published blog posts. The API caps a page at 50, so walk the
  // pages until a short one comes back.
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const res = await fetch(`${API_URL}/blogs?limit=50&page=${page}`, { next: { revalidate: 3600 } });
      if (!res.ok) break;
      const list: any[] = (await res.json()).blogs || [];
      blogPages.push(
        ...list.map((b: any) => ({
          url: `${SITE_URL}/blogs/${b.slug}`,
          lastModified: b.updatedAt ? new Date(b.updatedAt) : undefined,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        }))
      );
      if (list.length < 50) break;
    }
  } catch {}

  // Dynamic: published bhajans. The API caps a page at 60.
  let bhajanPages: MetadataRoute.Sitemap = [];
  try {
    for (let page = 1; page <= 30; page++) {
      const res = await fetch(`${API_URL}/bhajans?limit=60&page=${page}`, { next: { revalidate: 3600 } });
      if (!res.ok) break;
      const list: any[] = (await res.json()).items || [];
      bhajanPages.push(
        ...list
          .filter((b: any) => b?.slug)
          .map((b: any) => ({
            url: `${SITE_URL}/bhajans/${b.slug}`,
            lastModified: b.updatedAt ? new Date(b.updatedAt) : undefined,
            changeFrequency: "monthly" as const,
            priority: 0.5,
          }))
      );
      if (list.length < 60) break;
    }
  } catch {}

  // Bhajan taxonomy pages: composers, categories, moods and festivals (index + one page per item).
  for (const [type, seg] of [["author", "authors"], ["category", "categories"], ["mood", "moods"], ["festival", "festivals"]] as const) {
    bhajanPages.push({ url: `${SITE_URL}/bhajans/${seg}`, changeFrequency: "weekly" as const, priority: 0.6 });
    try {
      const res = await fetch(`${API_URL}/bhajans/taxonomy/${type}?limit=500`, { next: { revalidate: 3600 } });
      if (!res.ok) continue;
      const items: any[] = (await res.json()).items || [];
      bhajanPages.push(
        ...items
          .filter((t: any) => t?.slug && (type !== "author" || t.songCount > 0))
          .map((t: any) => ({ url: `${SITE_URL}/bhajans/${seg}/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.5 }))
      );
    } catch {}
  }

  // Dynamic: blog category pages that have posts
  let blogCategoryPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_URL}/blogs/categories`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const cats: any[] = data.categories || (Array.isArray(data) ? data : []);
      blogCategoryPages = cats
        .filter((c) => c?.slug && (c.count ?? 1) > 0)
        .map((c) => ({ url: `${SITE_URL}/blogs/categories/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.5 }));
    }
  } catch {}

  // Dynamic: event detail pages
  let eventPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_URL}/events`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const list: any[] = data.events || data.data || (Array.isArray(data) ? data : []);
      eventPages = list
        .filter((e) => e?._id)
        .map((e) => ({
          url: `${SITE_URL}/events/${e.slug || e._id}`,
          lastModified: e.updatedAt ? new Date(e.updatedAt) : undefined,
          changeFrequency: "weekly" as const,
          priority: 0.6,
        }));
    }
  } catch {}

  // Dynamic: shop products
  let productPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_URL}/shop/products?limit=500&sort=newest`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      productPages = (data.products || []).map((p: any) => ({
        url: `${SITE_URL}/shop/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
    }
  } catch {}

  // Dynamic: festival showcase pages
  let festivalPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_URL}/festival-showcases/public`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      festivalPages = list.map((f: any) => ({
        url: `${SITE_URL}/festivals/${f.slug}`,
        lastModified: f.updatedAt ? new Date(f.updatedAt) : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
    }
  } catch {}

  // Translated pages get a URL per language, all pointing at each other (hreflang), so searches in each
  // language can find them.
  const withLanguages: MetadataRoute.Sitemap = staticPages.flatMap((p) => {
    const path = p.url.slice(SITE_URL.length) || "/";
    const langs = pageLanguages(path);
    if (langs.length < 2) return [p];
    const languages = Object.fromEntries(LANGUAGES.filter((l) => langs.includes(l.code)).map((l) => [l.hreflang, `${SITE_URL}${localizedPath(path, l.code)}`]));
    return [
      { ...p, alternates: { languages } },
      ...OTHER_LOCALES.filter((code) => langs.includes(code)).map((code) => ({ ...p, url: `${SITE_URL}${localizedPath(path, code)}`, priority: Math.max(0.5, (p.priority ?? 0.5) - 0.1), alternates: { languages } })),
    ];
  });

  const centerPages: MetadataRoute.Sitemap = CENTERS.map((c) => ({
    url: `${SITE_URL}/centers/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.4,
  }));

  const storyPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/web-stories`, changeFrequency: "weekly" as const, priority: 0.5 },
    ...WEB_STORIES.map((s) => ({
      url: `${SITE_URL}/web-stories/${s.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];

  return [...withLanguages, ...centerPages, ...storyPages, ...blogPages, ...bhajanPages, ...blogCategoryPages, ...eventPages, ...productPages, ...festivalPages];
}