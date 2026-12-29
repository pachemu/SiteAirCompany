import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getProductById, getProducts } from "@/entities/product/api";
import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import {
  getNumericPrice,
  getProductImages,
  getProductKind,
  getProductName,
  KIND_LABEL,
  getShortName,
  getSimilarProducts,
  getStockInfo,
} from "@/entities/product/lib/product-view";
import products from "@/entities/product/model/products.data.json";
import type { Product } from "@/entities/product/model/types";
import { ProductDetailsWidget } from "@/widgets/product-details";
import { BRAND_NAME, BUSINESS_ID, OG_IMAGE, SITE_URL, pageUrl } from "@/shared/config/site";

export function generateStaticParams() {
  return (products as Array<{ id: string }>).map((p) => ({ id: p.id }));
}

const MAX_TITLE = 65;
const MAX_DESCRIPTION = 155;

function getImageUrl(product: Product): string | null {
  const [firstImage] = getProductImages(product);
  return firstImage ? new URL(firstImage, SITE_URL).toString() : null;
}

function getTitle(product: Product, all: Product[]): string {
  const kind = getProductKind(product);
  const nameOf = (item: Product) =>
    getProductKind(item) === "set"
      ? getShortName(item)
      : `${getShortName(item)}, ${KIND_LABEL[getProductKind(item)]}`;
  let name = nameOf(product);
  const twins = all.filter((item) => nameOf(item) === name);

  if (twins.length > 1) {
    name += ` (${twins.findIndex((item) => item.id === product.id) + 1})`;
  }

  const full = `${name} — ${kind === "set" ? "купить в Симферополе" : "Симферополь"}`;
  return full.length <= MAX_TITLE ? full : name.slice(0, MAX_TITLE);
}

function getDescription(product: Product): string {
  const price = getNumericPrice(product.price);
  const kind = getProductKind(product);
  const text = [
    `${getShortName(product)} в Симферополе`,
    price ? `: ${formatProductPrice(price)}.` : ".",
    ` ${KIND_LABEL[kind][0].toUpperCase()}${KIND_LABEL[kind].slice(1)}, мощность ${product.power} кВт.`,
    kind === "set" ? " Установка по Крыму, гарантия." : " Монтаж уточняйте.",
  ].join("");

  return text.length <= MAX_DESCRIPTION
    ? text
    : `${text.slice(0, MAX_DESCRIPTION - 1).trimEnd()}…`;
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

  const title = getTitle(product, await getProducts());
  const description = getDescription(product);
  const productUrl = pageUrl(`/catalog/${product.id}`);
  const imageUrl = getImageUrl(product);
  const image = imageUrl ? { url: imageUrl, alt: getProductName(product) } : OG_IMAGE;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title,
      description,
      url: productUrl,
      siteName: BRAND_NAME,
      locale: "ru_RU",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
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

  const productUrl = pageUrl(`/catalog/${product.id}`);
  const imageUrl = getImageUrl(product);
  const price = getNumericPrice(product.price);
  const productName = getProductName(product);
  const similar = getSimilarProducts(product, await getProducts());
  const availability = getStockInfo(product).schema;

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
        ...(price
          ? {
              offers: {
                "@type": "Offer",
                "@id": `${productUrl}#offer`,
                url: productUrl,
                priceCurrency: "RUB",
                price,
                ...(availability ? { availability } : {}),
                itemCondition: "https://schema.org/NewCondition",
                seller: { "@id": BUSINESS_ID },
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${productUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Главная",
            item: pageUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Каталог",
            item: pageUrl("/catalog"),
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
      <ProductDetailsWidget product={product} similar={similar} />
    </>
  );
}
