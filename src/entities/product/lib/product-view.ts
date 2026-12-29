import { DEFAULT_STOCK, STOCK_INFO } from "../config/availability";
import type { Product } from "../model/types";
import { formatProductPrice } from "./format-product-price";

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

export type ProductKind = "set" | "indoor" | "outdoor";

/** В этих категориях артикулы без наружного блока (1U…): это отдельные блоки. */
const BLOCK_CATEGORIES = [
  "Кассетный однопоточный",
  "Кассетный 4-х поточный",
  "Канальный",
  "Консольные",
  "Универсальный",
];

export function getProductKind(product: Product): ProductKind {
  const model = product.model.trim();

  if (/^\dU\d/.test(model)) return "outdoor";
  if (product.category === "Мультисплит") {
    return model.endsWith("-OUT") ? "outdoor" : "indoor";
  }

  return BLOCK_CATEGORIES.includes(product.category) && !/1U\d/.test(model)
    ? "indoor"
    : "set";
}

export const KIND_LABEL: Record<ProductKind, string> = {
  set: "сплит-система",
  indoor: "внутренний блок",
  outdoor: "наружный блок",
};

/** Короткое имя для title/description: бренд + первый артикул без повтора бренда. */
export function getShortName(product: Product): string {
  const code = product.model.trim().split(/\s+/)[0];
  const prefix = `${product.brand}-`;

  return code.startsWith(prefix)
    ? `${product.brand} ${code.slice(prefix.length)}`
    : `${product.brand} ${code}`;
}

/** В части записей вместо серии указан хладагент («фреон R32»). */
export function getHeading(product: Product): string {
  return product.series.startsWith("фреон")
    ? `${product.brand}: ${KIND_LABEL[getProductKind(product)]}`
    : `${product.brand} ${product.series}`;
}

/** Что подставить в поле «Площадь / модель» заявки. */
export function getLeadModel(product: Product): string {
  const price = getNumericPrice(product.price);
  const kind = getProductKind(product);
  const note = kind === "set" ? "с установкой" : KIND_LABEL[kind];

  return price
    ? `${getProductName(product)}, ${formatProductPrice(price)} (${note})`
    : getProductName(product);
}

/** Мощность охлаждения в кВт: первое число из строки вида «6,7 / 7,0». */
export function getCoolingKw(product: Product): number {
  const match = product.power.replace(",", ".").match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

/** Нижняя температура обогрева из каталога (20 значит −20 °C), 0 если не указана. */
export function getHeatingLimit(product: Product): number {
  const feature = product.features.join(" ").match(/Обогрев до [-−](\d{2})/);
  const series = product.series.match(/[-−](\d{2})\s?[СC]/);

  return Math.max(Number(feature?.[1] ?? 0), Number(series?.[1] ?? 0));
}

export function isInverter(product: Product): boolean {
  return (
    /DC|INVERTER|инвертор/i.test(product.series) ||
    /инверторн/i.test(`${product.features.join(" ")} ${product.description ?? ""}`)
  );
}

/** Готовые комплекты от дешёвых к дорогим. */
export function getSets(products: Product[]): Product[] {
  return products
    .filter((product) => getProductKind(product) === "set")
    .sort((a, b) => getNumericPrice(a.price) - getNumericPrice(b.price));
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

export function getStockInfo(product: Product) {
  const status = product.stock ?? DEFAULT_STOCK;
  return { status, ...STOCK_INFO[status] };
}

/** Отдельные блоки: монтаж в цену не входит. */
export function getPriceLabel(product: Product): string {
  const kind = getProductKind(product);
  if (kind === "set") return "Цена с установкой";
  return kind === "indoor" ? "Цена внутреннего блока" : "Цена наружного блока";
}

export function getPriceNote(product: Product): string {
  return getProductKind(product) === "set"
    ? "Монтаж, доставка и пусконаладка включены"
    : "Это один блок. Стоимость комплекта и монтажа уточняйте";
}
