import LeadershipView from "@/components/leadership/LeadershipView";
import JsonLd from "@/components/seo/JsonLd";
import { TEAM_GROUPS, TRUSTEES } from "@/lib/leadership";
import { pageSeo, SITE_URL } from "@/lib/seo";
import { localized } from "@/lib/i18n/seo";

const URL = `${SITE_URL}/leadership`;
const ORG = { "@type": "Organization", name: "Hare Krishna Vaikuntham, Visakhapatnam", url: SITE_URL };

const baseMetadata = pageSeo({
  title: "Our Leadership: Trustees and Temple Management",
  description:
    "Meet the trustees and the temple management devotees of Hare Krishna Vaikuntham, Visakhapatnam, serving the Hare Krishna Movement, Akshaya Patra and seva inspired by Srila Prabhupada.",
  path: "/leadership",
  keywords: [
    "Hare Krishna Vaikuntham leadership",
    "HKM Visakhapatnam trustees",
    "ISKCON Vizag leadership",
    "Madhu Pandit Dasa",
    "Chanchalapathi Dasa",
    "Suvyakta Narasimha Dasa",
    "Satya Gaura Chandra Swami",
    "Akshaya Patra trustees",
    "Hare Krishna Movement management",
  ],
  image: TRUSTEES[0].image,
});

const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${URL}#page`,
      url: URL,
      name: "Our Leadership: Trustees and Temple Management",
      description: "The trustees and temple management devotees of Hare Krishna Vaikuntham, Visakhapatnam.",
      inLanguage: "en-IN",
      isPartOf: { "@type": "WebSite", url: SITE_URL },
      about: ORG,
      primaryImageOfPage: TRUSTEES[0].image,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Leadership", item: URL },
      ],
    },
    {
      "@type": "ItemList",
      name: "Trustees of the Hare Krishna Movement",
      itemListElement: TRUSTEES.map((l, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Person",
          "@id": `${URL}#${l.slug}`,
          url: `${URL}#${l.slug}`,
          name: l.name,
          jobTitle: l.role,
          description: l.intro,
          image: l.image,
          memberOf: { "@type": "Organization", name: "Hare Krishna Movement" },
        },
      })),
    },
    {
      "@type": "ItemList",
      name: "Temple management devotees of Hare Krishna Vaikuntham",
      itemListElement: TEAM_GROUPS.flatMap((g) => g.members.map((m) => ({ g, m }))).map(({ g, m }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Person",
          "@id": `${URL}#${slug(m.name)}`,
          name: m.name,
          jobTitle: [g.title, m.role ?? g.note].filter(Boolean).join(", "),
          ...(m.image ? { image: m.image } : {}),
          worksFor: ORG,
        },
      })),
    },
  ],
};

export default function LeadershipPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <LeadershipView />
    </>
  );
}

export const generateMetadata = localized(baseMetadata);
