import { getProductById } from "@/entities/product/api";
import products from "@/entities/product/model/products.data.json";
import { ProductDetailsWidget } from "@/widgets/product-details";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Product } from "@/entities/product/model/types";
import { SITE_URL } from "@/shared/config/site";

export function generateStaticParams() {
  return (products as Array<{ id: string }>).map((p) => ({ id: p.id }));
}

function getProductImageUrl(product: Product): string | null {
  const firstImage = product.imageUrl
    ?.split(",")
    .map((url) => url.trim())
    .find((url) => url.startsWith("/") || url.startsWith("http"));

  if (!firstImage) return null;
  return new URL(firstImage, SITE_URL).toString();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return {
      title: "Товар не найден",
      robots: { index: false, follow: false },
    };
  }

  const productName = `${product.brand} ${product.series} ${product.model}`;
  const productUrl = new URL(`/catalog/${product.id}`, SITE_URL).toString();
  const imageUrl = getProductImageUrl(product);
  const numericPrice =
    typeof product.price === "number"
      ? product.price
      : Number(String(product.price).replace(/[^0-9.-]+/g, ""));
  const priceDescription =
    Number.isFinite(numericPrice) && numericPrice > 0
      ? ` Цена ${numericPrice.toLocaleString("ru-RU")} ₽`
      : "";
  const description =
    product.description?.trim() ||
    `${productName} в Симферополе и Крыму. Мощность ${product.power}, класс энергоэффективности ${product.energyClass}.${priceDescription} Продажа и установка.`;

  return {
    title: `${productName} — купить с установкой в Крыму`,
    description,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title: productName,
      description,
      url: productUrl,
      siteName: "Кондиционеры в Крыму",
      locale: "ru_RU",
      type: "website",
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                width: 1200,
                height: 630,
                alt: productName,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) return notFound();

  const productUrl = new URL(`/catalog/${product.id}`, SITE_URL).toString();
  const imageUrl = getProductImageUrl(product);
  const numericPrice =
    typeof product.price === "number"
      ? product.price
      : Number(String(product.price).replace(/[^0-9.-]+/g, ""));
  const hasNumericPrice = Number.isFinite(numericPrice) && numericPrice > 0;
  const productName = `${product.brand} ${product.series} ${product.model}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${productUrl}#product`,
        name: productName,
        brand: {
          "@type": "Brand",
          name: product.brand,
        },
        model: product.model,
        category: product.category,
        ...(imageUrl ? { image: imageUrl } : {}),
        description:
          product.description?.trim() ||
          `${productName}. Продажа и установка в Симферополе и Крыму.`,
        offers: {
          "@type": "Offer",
          "@id": `${productUrl}#offer`,
          url: productUrl,
          priceCurrency: "RUB",
          availability: "https://schema.org/InStock",
          ...(hasNumericPrice ? { price: numericPrice } : {}),
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@id": "https://xn-----elcgfranhucdie6ae6c2b9ff.xn--p1ai/#business",
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${productUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Главная",
            item: SITE_URL.toString(),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Каталог",
            item: new URL("/catalog", SITE_URL).toString(),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: productName,
            item: productUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailsWidget product={product} />
    </>
  );
}
