import { getHeading } from "../lib/product-view";
import type { Product } from "@/entities/product/model/types";

interface ProductMainHeaderProps {
  product: Product;
}

export function ProductMainHeader({ product }: ProductMainHeaderProps) {
  return (
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#0e7490]">
        {product.category}
      </p>
      <h1 className="m-0 text-2xl font-extrabold text-[#0c1527]">
        {getHeading(product)}
        <span className="mt-1 block break-words text-sm font-normal text-[#64748b]">
          {product.model}
        </span>
      </h1>
    </div>
  );
}
