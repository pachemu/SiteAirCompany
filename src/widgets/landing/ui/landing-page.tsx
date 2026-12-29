import Link from "next/link";

import { ProductCard } from "@/entities/product";
import { ProductLinks } from "@/entities/product/ui/product-links";
import type { Product } from "@/entities/product/model/types";
import { LeadRequestButton, ProductLeadButton } from "@/features/lead-request";
import { PHONE_E164, PHONE_HUMAN } from "@/shared/config/contacts";
import { LANDINGS } from "@/shared/config/landings";
import { pageUrl } from "@/shared/config/site";

export type LandingSection = {
  title: string;
  text?: string;
  products: Product[];
  /** cards: с фото и кнопками; links: компактный список для длинных подборок. */
  view: "cards" | "links";
};

export type Faq = { question: string; answer: string };

type LandingPageProps = {
  path: (typeof LANDINGS)[number]["href"];
  crumb: string;
  inCatalog?: boolean;
  h1: string;
  intro: string[];
  sections: LandingSection[];
  faq: Faq[];
};

export function LandingPage({ path, crumb, inCatalog, h1, intro, sections, faq }: LandingPageProps) {
  const crumbs = [
    { name: "Главная", href: "/" },
    ...(inCatalog ? [{ name: "Каталог", href: "/catalog" }] : []),
    { name: crumb, href: path },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: pageUrl(item.href),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };

  return (
    <div className="bg-[#f8fafc] px-4 py-8 text-[#0c1527] md:px-6 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <header className="space-y-4">
          <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-2 text-sm text-[#475569]">
            {crumbs.map((item, index) =>
              index === crumbs.length - 1 ? (
                <span key={item.href} aria-current="page">{item.name}</span>
              ) : (
                <span key={item.href} className="flex items-center gap-2">
                  <Link href={item.href} className="py-1 underline hover:text-[#0e7490]">{item.name}</Link>
                  <span aria-hidden="true">/</span>
                </span>
              ),
            )}
          </nav>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{h1}</h1>
          {intro.map((text) => (
            <p key={text} className="max-w-3xl text-base leading-relaxed text-[#334155]">{text}</p>
          ))}
          <div className="flex flex-col gap-3 sm:flex-row">
            <LeadRequestButton
              source="landing"
              defaultModel={h1}
              className="min-h-12 rounded-xl bg-cyan-700 px-6 text-sm font-semibold text-white hover:bg-cyan-800"
            >
              Оставить заявку
            </LeadRequestButton>
            <a
              href={`tel:${PHONE_E164}`}
              className="flex min-h-12 items-center justify-center rounded-xl border border-[#0e7490] px-6 text-sm font-semibold text-[#0e7490]!"
            >
              {PHONE_HUMAN}
            </a>
          </div>
        </header>

        {sections.map((section) => (
          <section key={section.title} className="space-y-4">
            <h2 className="text-2xl font-bold">{section.title}</h2>
            {section.text && <p className="max-w-3xl text-sm text-[#475569]">{section.text}</p>}
            {section.view === "links" ? (
              <ProductLinks products={section.products} />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 [&>*]:min-w-0">
                {section.products.map((product) => (
                  <ProductCard
                    key={product.id}
                    // описание не нужно карточке и раздувало бы HTML
                    product={{ ...product, description: null }}
                    actions={<ProductLeadButton product={{ ...product, description: null }} source="landing" />}
                  />
                ))}
              </div>
            )}
          </section>
        ))}

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Частые вопросы</h2>
          {faq.map(({ question, answer }) => (
            <details key={question} className="rounded-2xl bg-white p-4 shadow-sm">
              <summary className="cursor-pointer font-semibold">{question}</summary>
              <p className="mt-2 text-sm text-[#475569]">{answer}</p>
            </details>
          ))}
        </section>

        <nav aria-label="Другие подборки" className="flex flex-wrap gap-2">
          {[
            ...LANDINGS.filter((item) => item.href !== path),
            { href: "/catalog", label: "Весь каталог" },
            { href: "/#podbor", label: "Подобрать по площади" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm font-medium hover:border-[#0e7490] hover:text-[#0e7490]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
