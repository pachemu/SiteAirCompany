/**
 * Наличие товара. Статус конкретной позиции задаётся полем "stock" в products.data.json.
 * Позиции без поля получают DEFAULT_STOCK. Пока владелец не подтвердил остатки,
 * это "check": сайт не обещает наличие и не пишет availability в JSON-LD.
 */
export type StockStatus = "in_stock" | "on_order" | "check";

export const DEFAULT_STOCK: StockStatus = "check";

export const STOCK_INFO: Record<StockStatus, { label: string; schema?: string }> = {
  in_stock: { label: "В наличии", schema: "https://schema.org/InStock" },
  on_order: { label: "Под заказ", schema: "https://schema.org/BackOrder" },
  check: { label: "Наличие уточняйте" },
};
