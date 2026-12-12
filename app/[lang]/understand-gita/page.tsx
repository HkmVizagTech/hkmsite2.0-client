import JsonLd from "@/components/seo/JsonLd";
import UnderstandGitaClient from "@/components/understand-gita/UnderstandGitaClient";
import { breadcrumbJsonLd, pageSeo, SITE_URL, ORG_NAME } from "@/lib/seo";
import { localized } from "@/lib/i18n/seo";
import { CHAPTERS, FAQS } from "@/lib/understandGita";

const baseMetadata = pageSeo({
  title: "Understand Gita in 18 Days: Free Online Bhagavad Gita Course",
  description:
    "Free Bhagavad-gita course online: a live 60-minute class every day for 18 days in English and Telugu, with Q&A, recordings, study material and quizzes. Batches for adults, youth and kids. Register free.",
  path: "/understand-gita",
  image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/gita/kk-scene-field.webp",
  keywords: [
    "understand gita in 18 days",
    "free bhagavad gita course online",
    "bhagavad gita online classes",
    "learn bhagavad gita in 18 days",
    "bhagavad gita class in telugu",
    "bhagavad gita course for kids",
    "bhagavad gita course for beginners",
    "bhagavad gita as it is class",
    "gita classes Visakhapatnam",
    "ISKCON Vizag gita class",
    "free gita class online",
    "gita jayanti course",
  ],
});

export const generateMetadata = localized(baseMetadata);

export default function UnderstandGitaPage() {
  const url = `${SITE_URL}/understand-gita`;
  const provider = { "@type": "Organization", name: ORG_NAME, url: SITE_URL };
  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${url}#course`,
    name: "Understand Gita in 18 Days",
    description:
      "A free online Bhagavad-gita course with a 60-minute live class each day for 18 days, one chapter at a time, with Q&A, recordings, study material and quizzes.",
    url,
    image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/gita/kk-scene-field.webp",
    provider,
    inLanguage: ["en", "te"],
    isAccessibleForFree: true,
    educationalLevel: "Beginner",
    teaches: CHAPTERS.map((c, i) => `Chapter ${i + 1}: ${c.en}`),
    audience: { "@type": "Audience", audienceType: "Adults, youth and kids" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR", category: "Free", availability: "https://schema.org/InStock", url },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: "PT60M per day for 18 days",
      inLanguage: ["en", "te"],
      instructor: provider,
    },
  };
  const pageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: "Understand Gita in 18 Days: Free Online Bhagavad Gita Course",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${url}#course` },
    inLanguage: "en-IN",
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <JsonLd data={courseLd} />
      <JsonLd data={pageLd} />
      <JsonLd data={faqLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Understand Gita in 18 Days", path: "/understand-gita" }])} />
      <UnderstandGitaClient />
    </>
  );
}
