import type { Product } from "../model/types";

export const PLACEHOLDER_IMAGE = "/images/product-placeholder.svg";

export function getProductImages(product: Product): string[] {
  return (product.imageUrl ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter((url) => url.startsWith("/") || url.startsWith("http"));
}

export function getNumericPrice(price: Product["price"]): number {
  const value =
    typeof price === "number"
      ? price
      : Number(price.replace(/[^0-9.-]+/g, ""));

  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function getProductName(product: Product): string {
  return `${product.brand} ${product.series} ${product.model}`;
}

/** Короткое имя для title/description: бренд + первый артикул модели. */
export function getShortName(product: Product): string {
  return `${product.brand} ${product.model.trim().split(/\s+/)[0]}`;
}

export function getSimilarProducts(
  product: Product,
  products: Product[],
  limit = 4,
): Product[] {
  const price = getNumericPrice(product.price);

  return products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .sort(
      (a, b) =>
        Math.abs(getNumericPrice(a.price) - price) -
        Math.abs(getNumericPrice(b.price) - price),
    )
    .slice(0, limit);
}

/** Блоки мультисплита продаются по отдельности: монтаж в их цену не входит. */
export function getPriceLabel(product: Product): string {
  if (product.category !== "Мультисплит") return "Цена с установкой";
  return product.model.trim().endsWith("-OUT")
    ? "Цена наружного блока"
    : "Цена внутреннего блока";
}

export function getPriceNote(product: Product): string {
  return product.category === "Мультисплит"
    ? "Стоимость монтажа мультисплит-системы уточняйте"
    : "Монтаж, доставка и пусконаладка включены";
}
