import { getProducts } from "@/entities/product/api";
import {
  getCatalogFilterOptions,
  DEFAULT_CATALOG_FILTERS,
} from "@/features/catalog-filters";
import { CatalogShowcase } from "@/widgets/catalog-showcase";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Каталог кондиционеров в Симферополе | Купить кондиционер в Крыму",
  description:
    "Каталог кондиционеров в Симферополе. Купить кондиционер в Крыму по лучшим ценам. Установка и монтаж кондиционеров в 82 регионе.",
  alternates: {
    canonical: "/catalog",
  },
  openGraph: {
    title: "Каталог кондиционеров в Симферополе",
    description:
      "Подбор и установка кондиционеров Haier и HEC в Симферополе и по всему Крыму.",
    url: "/catalog",
    siteName: "Кондиционеры в Крыму",
    locale: "ru_RU",
    type: "website",
  },
  keywords: [
    "кондиционеры симферополь",
    "купить кондиционер",
    "купить в крыму",
    "установка кондиционера",
    "установка в симферополе",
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
    <main className="flex flex-1 bg-[#f8fafc] text-[#0c1527]">
      <div className="mx-auto flex w-full flex-1 flex-col gap-8 px-4 py-8 md:px-6 xl:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#0c1527] md:text-4xl">
          Каталог кондиционеров в Симферополе
        </h1>
        <CatalogShowcase
          products={catalogProducts}
          totalProducts={catalogProducts.length}
          filters={DEFAULT_CATALOG_FILTERS}
          options={filterOptions}
        />
      </div>
    </main>
  );
}
