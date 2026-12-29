import type { MetadataRoute } from "next";

import { getProducts } from "@/entities/product/api";
import { LANDINGS } from "@/shared/config/landings";
import { pageUrl } from "@/shared/config/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();

  return [
    { url: pageUrl("/"), priority: 1 },
    { url: pageUrl("/catalog"), priority: 0.9 },
    { url: pageUrl("/about"), priority: 0.6 },
    ...LANDINGS.map(({ href }) => ({ url: pageUrl(href), priority: 0.8 })),
    ...products.map((product) => ({
      url: pageUrl(`/catalog/${product.id}`),
      priority: 0.7,
    })),
  ];
}
