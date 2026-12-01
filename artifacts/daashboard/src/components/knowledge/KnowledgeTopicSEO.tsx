import { useEffect } from "react";
import { ChevronDown } from "lucide-react";
import type { TopicSEO } from "@/data/knowledgeTopicsSEO";

interface Props {
  slug: string;
  shortTitle: string;
  stageTitle: string;
  seo: TopicSEO;
}

const SITE = "https://averageautoshopper.com";

/**
 * Injects per-topic head metadata (title, description, canonical, OG tags)
 * plus stacked JSON-LD: Article + FAQPage + SpeakableSpecification + BreadcrumbList.
 *
 * Also renders the visible "Quick Answer" TL;DR block and the FAQ accordion
 * — the visible UI that the schema mirrors. Place both at the top of the article.
 */
export const KnowledgeTopicSEO = ({ slug, shortTitle, stageTitle, seo }: Props) => {
  const canonical = `${SITE}/knowledge/${slug}`;

  useEffect(() => {
    document.title = seo.metaTitle;

    const setMeta = (selector: string, attr: string, name: string, content: string) => {
      let el = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', "name", "description", seo.metaDescription);
    setMeta('meta[property="og:title"]', "property", "og:title", seo.metaTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", seo.metaDescription);
    setMeta('meta[property="og:url"]', "property", "og:url", canonical);
    setMeta('meta[property="og:type"]', "property", "og:type", "article");

    let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;

    const jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: seo.metaTitle,
        description: seo.metaDescription,
        author: { "@type": "Organization", name: "Average Auto Shopper" },
        publisher: {
          "@type": "Organization",
          name: "Average Auto Shopper",
          logo: { "@type": "ImageObject", url: `${SITE}/favicon.png` },
        },
        mainEntityOfPage: canonical,
        articleSection: stageTitle,
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: seo.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        url: canonical,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: [".tldr-block", "h1"],
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Knowledge Base", item: `${SITE}/knowledge` },
          { "@type": "ListItem", position: 3, name: shortTitle, item: canonical },
        ],
      },
    ];

    let script = document.head.querySelector(
      'script[data-knowledge-seo]'
    ) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-knowledge-seo", "true");
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);

    return () => {
      script?.remove();
    };
  }, [slug, shortTitle, stageTitle, seo, canonical]);

  return null;
};

/** Visible Quick Answer block. The .tldr-block class is targeted by SpeakableSpecification. */
export const TldrBlock = ({ text }: { text: string }) => (
  <aside
    data-no-read
    className="tldr-block not-prose border-l-4 border-primary bg-primary/5 rounded-r-lg p-4 md:p-5 my-6"
    aria-label="Quick answer"
  >
    <p className="text-xs font-bold uppercase tracking-wide text-primary mb-2">Quick Answer</p>
    <p className="text-base leading-relaxed text-foreground/90 m-0">{text}</p>
  </aside>
);

/** Visible FAQ accordion. The same Q&A drive FAQPage JSON-LD. */
export const TopicFAQs = ({ faqs }: { faqs: { q: string; a: string }[] }) => {
  if (!faqs?.length) return null;
  return (
    <section className="not-prose mt-14 pt-10 border-t border-border" aria-label="Frequently asked questions">
      <h2 className="text-2xl font-semibold mb-5">Frequently Asked Questions</h2>
      <div className="space-y-4">
        {faqs.map((f, i) => (
          <details
            key={i}
            className="group border border-border bg-card rounded-xl p-5 open:shadow-sm transition-shadow"
          >
            <summary className="font-medium cursor-pointer list-none flex items-start justify-between gap-3">
              <span>{f.q}</span>
              <ChevronDown className="h-4 w-4 mt-1 text-muted-foreground shrink-0 group-open:rotate-180 transition-transform" />
            </summary>
            <p className="text-sm text-muted-foreground leading-relaxed mt-4">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};
