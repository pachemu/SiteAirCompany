import Link from "next/link";

import { formatProductPrice } from "../lib/format-product-price";
import { getProductName } from "../lib/product-view";
import type { Product } from "../model/types";

export function ProductLinks({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <Link
            href={`/catalog/${product.id}`}
            prefetch={false}
            className="flex h-full flex-col justify-between gap-2 rounded-2xl bg-white p-4 text-sm text-[#334155] shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="break-words">{getProductName(product)}</span>
            <span className="font-bold text-[#0c1527]">
              {formatProductPrice(product.price)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
