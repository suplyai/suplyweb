import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/site/Layout";
import { Arrow, SmartLink } from "@/components/site/primitives";
import { Reveal, SplitReveal } from "@/components/site/motion";
import { useActiveSection } from "@/components/site/useActiveSection";
import { ContentsRail } from "@/components/field-guide/ContentsRail";
import { FIELD_GUIDE_INTRO, FIELD_GUIDE_PATH, FIELD_GUIDE_TOPICS, GUIDE_ARTICLES, guidePath, type GuideArticle } from "@/content/field-guide/catalog";
import { routeMeta } from "@/routeMeta";
import { ORG_ID, pageUrl } from "@/seo/site";

/**
 * The Field guide's index: every article, arranged by topic in the catalog's
 * order. No dates and no "latest": a new batch takes its place among the topics.
 */

const TOPIC_IDS = FIELD_GUIDE_TOPICS.map((t) => t.id);

/** One article in a list: its title and description, the whole row a link. */
export function ArticleRow({ article }: { article: GuideArticle }) {
  return (
    <li className="border-b border-gray-20">
      <SmartLink href={guidePath(article.slug)} className="group flex items-start justify-between gap-6 py-5 md:py-6">
        <span className="min-w-0">
          <span className="type-h5 block text-ink decoration-gray-30 underline-offset-4 group-hover:underline">{article.title}</span>
          <span className="mt-1.5 block text-[0.9375rem] leading-relaxed text-gray-60">{article.description}</span>
        </span>
        <Arrow className="mt-1.5 h-4 w-4 shrink-0 text-gray-40 transition-all duration-300 group-hover:translate-x-1 group-hover:text-ink" />
      </SmartLink>
    </li>
  );
}

export default function FieldGuidePage() {
  const active = useActiveSection(TOPIC_IDS);
  const meta = routeMeta[FIELD_GUIDE_PATH];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${pageUrl(FIELD_GUIDE_PATH)}#articles`,
    name: `Suply Field guide: ${FIELD_GUIDE_INTRO.title}`,
    description: meta.description,
    author: { "@id": ORG_ID },
    numberOfItems: GUIDE_ARTICLES.length,
    itemListOrder: "https://schema.org/ItemListUnordered",
    itemListElement: GUIDE_ARTICLES.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: pageUrl(a.path),
      name: a.title,
    })),
  };

  return (
    <Layout lang="en">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <section className="pb-14 pt-14 md:pb-20 md:pt-24">
        <div className="container-x">
          <SplitReveal as="h1" trigger="mount" text="Field guide" className="type-display" />
          <Reveal delay={0.15} y={16}>
            <p className="type-h2 mt-3 max-w-[48rem] text-gray-40 md:mt-4">{FIELD_GUIDE_INTRO.title}</p>
          </Reveal>
          <div className="mt-12 grid gap-8 md:mt-16 lg:grid-cols-12 lg:gap-12">
            <Reveal delay={0.25} y={16} className="lg:col-span-7">
              <p className="text-xl-body text-ink">{FIELD_GUIDE_INTRO.lead}</p>
            </Reveal>
            <Reveal delay={0.32} y={16} className="lg:col-span-4 lg:col-start-9">
              <p className="text-l-body text-gray-60">{FIELD_GUIDE_INTRO.body}</p>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-gray-60">
                {GUIDE_ARTICLES.length} {FIELD_GUIDE_INTRO.audience}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="container-x lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="mb-14 lg:col-span-3 lg:mb-0">
            <ContentsRail label="Field guide topics" items={FIELD_GUIDE_TOPICS.map((t) => ({ id: t.id, label: t.title }))} active={active} />
          </div>

          <div className="min-w-0 lg:col-span-8 lg:col-start-5">
            {FIELD_GUIDE_TOPICS.map((topic) => (
              <section
                key={topic.id}
                id={topic.id}
                aria-labelledby={`${topic.id}-title`}
                className="mt-16 scroll-mt-[calc(var(--header-h)+1.5rem)] first:mt-0 md:mt-20"
              >
                <h2 id={`${topic.id}-title`} className="type-h3 mb-4 md:mb-6">
                  {topic.title}
                </h2>
                <ul className="border-t border-gray-20">
                  {topic.articles.map((a) => (
                    <ArticleRow key={a.slug} article={a} />
                  ))}
                </ul>
              </section>
            ))}

            <p className="mt-16 max-w-[40rem] text-[0.875rem] leading-[1.75] text-gray-50">{FIELD_GUIDE_INTRO.note}</p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
