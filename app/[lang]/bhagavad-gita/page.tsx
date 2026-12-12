import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, HeartHandshake } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import PageHero from "@/components/PageHero";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageSeo, SITE_URL, ORG_NAME } from "@/lib/seo";
import { localized } from "@/lib/i18n/seo";
import { CHAPTERS, CHAPTER_SUMMARIES, VERSE } from "@/lib/understandGita";

// Reference page for people searching "Bhagavad Gita 18 chapters", "Bhagavad Gita chapter summary",
// "what is Bhagavad Gita", "Gita Jayanti". It feeds the free course and Gita Daan pages with internal links.
const PATH = "/bhagavad-gita";
const TITLE = "Bhagavad Gita: 18 Chapters Summary, Meaning & Free Course";

const baseMetadata = pageSeo({
  title: TITLE,
  description:
    "Bhagavad-gita As It Is explained: all 18 chapters with a short summary of each, the key verse on karma-yoga, what Gita Jayanti is, and a free online Gita course in English and Telugu.",
  path: PATH,
  keywords: [
    "bhagavad gita 18 chapters",
    "bhagavad gita chapter wise summary",
    "bhagavad gita as it is",
    "what is bhagavad gita",
    "bhagavad gita meaning",
    "gita jayanti",
    "bhagavad gita in telugu",
    "bhagavad gita class online",
    "learn bhagavad gita",
    "bhagavad gita Visakhapatnam",
  ],
});
export const generateMetadata = localized(baseMetadata);

const FAQS = [
  { q: "What is the Bhagavad-gita?", a: "The Bhagavad-gita, \"the Song of God\", is a conversation of 700 verses in 18 chapters in which Sri Krishna teaches Arjuna on the battlefield of Kurukshetra. It explains the soul, duty, devotion and the goal of life." },
  { q: "How many chapters and verses are in the Bhagavad-gita?", a: "There are 18 chapters and 700 verses. This page gives a short summary of each chapter." },
  { q: "Who spoke the Bhagavad-gita?", a: "Sri Krishna, the Supreme Personality of Godhead, spoke it to His friend and devotee Arjuna just before the battle of Kurukshetra. It is part of the Mahabharata." },
  { q: "What is Gita Jayanti?", a: "Gita Jayanti is the anniversary of the day Sri Krishna spoke the Bhagavad-gita. It falls on Moksada (Vaikuntha) Ekadashi in the month of Margashirsha, and devotees mark it by reading the Gita and sharing it with others." },
  { q: "What is Bhagavad-gita As It Is?", a: "Bhagavad-gita As It Is is the edition translated with commentary by A.C. Bhaktivedanta Swami Srila Prabhupada, the founder-acharya of ISKCON. It presents the Gita's message as received through the disciplic succession, without personal reinterpretation." },
  { q: "Can I learn the Bhagavad-gita online for free?", a: "Yes. Our Understand Gita in 18 Days course offers a free 60-minute live class every day, with recordings, study material and quizzes, in English and Telugu, with batches for adults, youth and kids." },
];

export default async function BhagavadGitaPage() {
  const url = `${SITE_URL}${PATH}`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: TITLE,
        description: "A chapter-by-chapter summary of the Bhagavad-gita As It Is, with the key verse on karma-yoga and a free online course.",
        inLanguage: "en-IN",
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: ORG_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: ORG_NAME, url: SITE_URL },
        about: { "@type": "Book", name: "Bhagavad-gita As It Is" },
      },
      {
        "@type": "ItemList",
        name: "The 18 chapters of the Bhagavad-gita",
        numberOfItems: CHAPTERS.length,
        itemListElement: CHAPTERS.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `Chapter ${i + 1}: ${c.en}`,
          url: `${url}#chapter-${i + 1}`,
        })),
      },
    ],
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <PageLayout>
      <JsonLd data={graph} />
      <JsonLd data={faqLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Bhagavad Gita", path: PATH }])} />
      <div className="bg-background">
        <PageHero
          title="The Bhagavad-gita: 18 Chapters Explained"
          subtitle="A short, clear summary of every chapter of the Song of God, as presented in Bhagavad-gita As It Is."
          breadcrumb="Bhagavad Gita"
          eyebrow="Gita Wisdom"
        />

        <section className="vk-section">
          <div className="vk-container grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
            <div>
              <h2 className="vk-h2">What is the Bhagavad-gita?</h2>
              <p className="vk-lead mt-4">
                The Bhagavad-gita is a conversation of 700 verses between Sri Krishna and Arjuna on the battlefield of Kurukshetra.
                Arjuna, confused about his duty, surrenders to Krishna, and Krishna answers with timeless knowledge about the soul,
                action, devotion and the purpose of life.
              </p>
              <p className="mt-4 leading-relaxed text-ink/80">
                Srila Prabhupada&apos;s <strong>Bhagavad-gita As It Is</strong> presents this message as it has been handed down
                through the disciplic succession. Its eighteen chapters move from Arjuna&apos;s grief to the final instruction
                to surrender to Krishna. Gita Jayanti, the day Krishna spoke it, is observed every year on Moksada Ekadashi.
              </p>
            </div>
            <div className="vk-card p-6 md:p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-vk-600">Verse to remember · {VERSE.ref}</p>
              <p className="mt-3 font-serif-display text-xl italic leading-snug text-ink">{VERSE.translit}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{VERSE.meaning}</p>
            </div>
          </div>
        </section>

        <section className="vk-section vk-band">
          <div className="vk-container">
            <h2 className="vk-h2 text-center">The 18 chapters at a glance</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-2">
              {CHAPTERS.map((c, i) => (
                <li key={c.en} id={`chapter-${i + 1}`} className="vk-card scroll-mt-24 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-vk-600">Chapter {i + 1} · {c.sa}</p>
                  <h3 className="mt-1 font-heading text-lg font-bold text-ink">{c.en}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{CHAPTER_SUMMARIES[i]}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="vk-section">
          <div className="vk-container">
            <h2 className="vk-h2 text-center">Learn it, read it, share it</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { icon: GraduationCap, title: "Free Gita course", text: "Understand Gita in 18 Days: a live 60-minute class every day, in English and Telugu.", href: "/understand-gita", cta: "Join free" },
                { icon: BookOpen, title: "Get the book", text: "Bhagavad-gita As It Is is available in our shop.", href: "/shop", cta: "Visit the shop" },
                { icon: HeartHandshake, title: "Gita Daan Seva", text: "Sponsor copies of the Gita for students, prisoners and seekers from ₹300.", href: "/gita-daan", cta: "Sponsor a Gita" },
              ].map((c) => (
                <Link key={c.title} href={c.href} className="vk-card group flex flex-col p-6 transition-shadow hover:shadow-lift">
                  <span className="vk-icon-chip"><c.icon className="h-5 w-5" /></span>
                  <span className="mt-4 font-heading text-lg font-bold text-ink group-hover:text-vk-700">{c.title}</span>
                  <span className="mt-1 flex-1 text-sm leading-6 text-ink/75">{c.text}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-vk-700">{c.cta} <ArrowRight className="h-4 w-4" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="vk-section vk-band">
          <div className="vk-container max-w-3xl">
            <h2 className="vk-h2 text-center">Frequently asked questions</h2>
            <div className="mt-8 space-y-3">
              {FAQS.map((f) => (
                <details key={f.q} className="vk-card group p-5">
                  <summary className="cursor-pointer list-none font-heading font-bold text-ink">{f.q}</summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
