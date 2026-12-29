"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCartOutlined } from "@ant-design/icons";

import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import type { Product } from "@/entities/product/model/types";
import { PHONE_E164 } from "@/shared/config/contacts";
import { getPriceLabel, getProductKind, getProductImages, getStockInfo, PLACEHOLDER_IMAGE } from "@/entities/product/lib/product-view";
import { BLUR_DATA_URL } from "@/shared/lib/image-placeholder";

type ProductCardProps = {
  product: Product;
  priority?: boolean;
  /** Кнопки из верхних слоёв (заявка), чтобы entity не зависела от feature. */
  actions?: React.ReactNode;
};

export function ProductCard({ product, priority = false, actions }: ProductCardProps) {
  const images = getProductImages(product);
  const stock = getStockInfo(product);
  const extraPhotos = images.length - 1;

  const featureLimit = 4;
  const featureItems = product.features.slice(0, featureLimit);
  const hiddenFeatureCount = product.features.length - featureItems.length;
  const tagClass = "rounded-full border border-[#e2e8f0] bg-[#f1f5f9] px-2 py-0.5 text-[11px] leading-5 text-[#334155]";

  return (
    <div className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
      <div className="relative overflow-hidden bg-[#f8fafc]">
        <div
          className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-md ${
            stock.status === "in_stock" ? "bg-[#0e7490] text-white" : "bg-white text-[#334155]"
          }`}
        >
          {stock.label}
        </div>
        {extraPhotos > 0 && (
          <span className="absolute bottom-2 right-3 z-10 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#334155] shadow-sm">
            +{extraPhotos} фото
          </span>
        )}

        <Link href={`/catalog/${product.id}`} prefetch={false}>
          <Image
            src={images[0] ?? PLACEHOLDER_IMAGE}
            alt={`Кондиционер ${product.brand} ${product.model} — купить в Симферополе`}
            width={400}
            height={340}
            className="h-56 w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            priority={priority}
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-3">
          <div className="space-y-1 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0e7490]">
              {product.category}
            </p>
            <Link href={`/catalog/${product.id}`} prefetch={false}>
              <h3 className="m-0 text-base font-bold leading-tight text-[#0c1527] transition-colors group-hover:text-[#0e7490]">
                {product.brand} {product.series}
              </h3>
            </Link>
            <p className="break-words text-left text-xs text-[#64748b]">{product.model}</p>
          </div>

          <dl className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#64748b]">Мощность</dt>
              <dd className="m-0 text-right font-medium text-[#334155]">{product.power}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#64748b]">Энергоэффективность</dt>
              <dd className="m-0 text-right font-medium text-[#334155]">{product.energyClass || "—"}</dd>
            </div>
          </dl>

          {featureItems.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {featureItems.map((feature) => (
                <span key={feature} className={tagClass}>
                  {feature}
                </span>
              ))}
              {hiddenFeatureCount > 0 && <span className={tagClass}>+{hiddenFeatureCount}</span>}
            </div>
          )}
        </div>

        <div className="mt-4 space-y-3 pt-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#64748b]">{getPriceLabel(product)}</p>
            <p className="m-0 text-xl font-extrabold tracking-tight text-[#0c1527]">
              {formatProductPrice(product.price)}
            </p>
          </div>

          <a
            href={`tel:${PHONE_E164}`}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0e7490] px-3 text-sm font-semibold text-white! transition-colors hover:bg-[#155e75]"
          >
            <ShoppingCartOutlined aria-hidden="true" />
            {getProductKind(product) !== "set" ? "Заказать" : "Купить с установкой"}
          </a>
          {actions}
        </div>
      </div>
    </div>
  );
}
