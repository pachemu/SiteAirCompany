import { getProducts } from "@/entities/product/api";
import {
  getCatalogFilterOptions,
  DEFAULT_CATALOG_FILTERS,
} from "@/features/catalog-filters";
import { CatalogShowcase } from "@/widgets/catalog-showcase";
import type { Metadata } from "next";
import Link from "next/link";

import { ProductLinks } from "@/entities/product/ui/product-links";
import { LANDINGS } from "@/shared/config/landings";
import { BRAND_NAME, OG_IMAGE, pageUrl } from "@/shared/config/site";

export const metadata: Metadata = {
  title: { absolute: "Каталог кондиционеров в Симферополе — цены в Крыму" },
  description:
    "Каталог кондиционеров Haier и HEC с ценами: сплит, мультисплит, канальные и кассетные модели. Установка в Симферополе и по всему Крыму.",
  alternates: {
    canonical: "/catalog",
  },
  openGraph: {
    title: "Каталог кондиционеров в Симферополе",
    description:
      "Подбор и установка кондиционеров Haier и HEC в Симферополе и по всему Крыму.",
    url: "/catalog",
    siteName: BRAND_NAME,
    images: [OG_IMAGE],
    locale: "ru_RU",
    type: "website",
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: pageUrl("/") },
    { "@type": "ListItem", position: 2, name: "Каталог", item: pageUrl("/catalog") },
  ],
};

export default async function CatalogPage() {
  const products = await getProducts();
  const filterOptions = getCatalogFilterOptions(products);
  const catalogProducts = products.map((product) => ({
    id: product.id,
    category: product.category,
    brand: product.brand,
    series: product.series,
    model: product.model,
    power: product.power,
    energyClass: product.energyClass,
    price: product.price,
    features: product.features,
    imageUrl: product.imageUrl,
    name: product.name,
    area: product.area,
  }));

  return (
    <div className="flex flex-1 bg-[#f8fafc] text-[#0c1527]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <div className="mx-auto flex w-full flex-1 flex-col gap-8 px-4 py-8 md:px-6 xl:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#0c1527] md:text-4xl">
          Каталог кондиционеров в Симферополе
        </h1>
        <nav aria-label="Подборки" className="flex flex-wrap gap-2">
          {[...LANDINGS, { href: "/#podbor", label: "Подобрать по площади" }].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-full border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm font-medium hover:border-[#0e7490] hover:text-[#0e7490]"
            >
              {label}
            </Link>
          ))}
        </nav>
        <CatalogShowcase
          products={catalogProducts}
          totalProducts={catalogProducts.length}
          filters={DEFAULT_CATALOG_FILTERS}
          options={filterOptions}
        />
        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Все модели по типам</h2>
          {filterOptions.areas.map((category) => (
            <details key={category} className="rounded-2xl bg-[#e2e8f0]/60 p-4">
              <summary className="cursor-pointer font-semibold">{category}</summary>
              <div className="pt-4">
                <ProductLinks
                  products={products.filter((product) => product.category === category)}
                />
              </div>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
