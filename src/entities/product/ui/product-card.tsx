import Image from "next/image";
import Link from "next/link";
import { Button, Carousel, Tag } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";

import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import type { Product } from "@/entities/product/model/types";
import { PHONE_E164 } from "@/shared/config/contacts";
import { getPriceLabel, getProductImages, PLACEHOLDER_IMAGE } from "@/entities/product/lib/product-view";
import { BLUR_DATA_URL } from "@/shared/lib/image-placeholder";

type ProductCardProps = {
  product: Product;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const images = getProductImages(product);
  const galleryImages = images.length > 0 ? images : [PLACEHOLDER_IMAGE];

  const featureLimit = 4;
  const featureItems = product.features.slice(0, featureLimit);
  const hiddenFeatureCount = product.features.length - featureItems.length;

  const getImageAlt = (index: number) =>
    index === 0
      ? `Кондиционер ${product.brand} ${product.model} — купить в Симферополе`
      : `${product.brand} ${product.model}, фото ${index + 1}`;

  const slides = galleryImages.map((url, index) => (
    <div key={url}>
      <Link href={`/catalog/${product.id}`} prefetch={false}>
        <Image
          src={url}
          alt={getImageAlt(index)}
          width={400}
          height={340}
          className="h-56 w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          priority={priority && index === 0}
        />
      </Link>
    </div>
  ));

  return (
    <div className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
      <div className="relative overflow-hidden bg-[#f8fafc]">
        <div className="absolute left-3 top-3 z-10 rounded-full bg-[#0891b2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
          В наличии
        </div>

        {slides.length > 1 ? (
          <Carousel effect="fade" autoplay autoplaySpeed={4000} dots={false} arrows={false}>
            {slides}
          </Carousel>
        ) : (
          slides
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-3">
          <div className="space-y-1 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0e7490]">
              {product.category}
            </p>
            <Link href={`/catalog/${product.id}`} prefetch={false}>
              <h3 className="m-0 text-base font-bold leading-tight text-[#0c1527] transition-colors group-hover:text-[#0891b2]">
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
                <Tag
                  key={feature}
                  className="!m-0 !rounded-full !border-[#e2e8f0] !bg-[#f1f5f9] !px-2 !py-0.5 !text-[11px] !text-[#334155]"
                >
                  {feature}
                </Tag>
              ))}
              {hiddenFeatureCount > 0 && (
                <Tag className="!m-0 !rounded-full !border-[#e2e8f0] !bg-[#f1f5f9] !px-2 !py-0.5 !text-[11px] !text-[#64748b]">
                  +{hiddenFeatureCount}
                </Tag>
              )}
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

          <div className="flex gap-2">
            <Button
              type="primary"
              size="middle"
              icon={<ShoppingCartOutlined />}
              className="!flex-1 !rounded-xl !bg-[#0ea5e9] !border-[#0ea5e9] !text-white !font-semibold hover:!bg-[#0284c7]"
              href={`tel:${PHONE_E164}`}
            >
              {product.category === "Мультисплит" ? "Заказать" : "Купить с установкой"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
