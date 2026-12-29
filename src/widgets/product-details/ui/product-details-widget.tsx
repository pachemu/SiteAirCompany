"use client";

import Link from "next/link";

import { getNumericPrice, getPriceLabel, getPriceNote, getProductKind, getProductImages, getProductName, getCoolingKw, getHeatingLimit, getLeadModel, getStockInfo } from "@/entities/product/lib/product-view";
import { ProductLinks } from "@/entities/product/ui/product-links";
import type { Product } from "@/entities/product/model/types";
import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import { ProductDescription } from "@/entities/product/ui/product-description";
import { ProductMainHeader } from "@/entities/product/ui/product-main-header";
import { ProductGallery } from "@/entities/product/ui/product-gallery";
import { ProductSpecs } from "@/entities/product/ui/product-specs";
import { RoomFit } from "@/features/cool-room/ui/room-fit";
import { ProductLeadButton } from "@/features/lead-request";
import { ProductActionButtons } from "@/features/product-actions/ui/product-action-buttons";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
} from "@ant-design/icons";

interface ProductDetailsWidgetProps {
  product: Product;
  similar: Product[];
}

export function ProductDetailsWidget({ product, similar }: ProductDetailsWidgetProps) {
  const images = getProductImages(product);
  const stock = getStockInfo(product);

  return (
    <div data-lead-model={getLeadModel(product)} className="bg-[#f8fafc] py-8 pb-16 text-[#0c1527] md:py-12 md:pb-24">
      <div className="mx-auto w-full max-w-6xl px-4 md:px-6 xl:px-8">
        <nav aria-label="Хлебные крошки" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[#475569]">
          <Link href="/" className="py-1 hover:text-[#0e7490]">Главная</Link>
          <span aria-hidden="true">/</span>
          <Link href="/catalog" className="py-1 hover:text-[#0e7490]">Каталог</Link>
          <span aria-hidden="true">/</span>
          <Link
            href={{ pathname: "/catalog", query: { area: product.category } }}
            className="py-1 hover:text-[#0e7490]"
          >
            {product.category}
          </Link>
        </nav>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10 xl:gap-12">
          <div className="lg:col-span-6 xl:col-span-7 lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)]">
            <ProductGallery images={images} name={getProductName(product)} />
          </div>
          <div className="flex w-full min-w-0 flex-col gap-5 lg:col-span-6 xl:col-span-5">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ecfeff] px-3 py-1 text-xs font-bold text-[#155e75]">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${stock.status === "in_stock" ? "bg-[#22c55e]" : "bg-[#64748b]"}`}
              />
              {stock.label}
            </div>

            <ProductMainHeader product={product} />

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-[#64748b]">
                {getPriceLabel(product)}
              </div>
              <div className="text-3xl font-extrabold leading-tight text-[#0c1527]">
                {getNumericPrice(product.price)
                  ? formatProductPrice(product.price)
                  : "Цена по запросу"}
              </div>
              <p className="mt-1 text-xs text-[#64748b]">
                {getPriceNote(product)}
              </p>
            </div>

            <ProductActionButtons
              buyLabel={getProductKind(product) !== "set" ? "Заказать" : undefined}
            />

            {getProductKind(product) === "set" && getCoolingKw(product) > 0 ? (
              <RoomFit modelKw={getCoolingKw(product)} leadModel={getLeadModel(product)} />
            ) : (
              <ProductLeadButton product={product} source="product_page" />
            )}

            {getProductKind(product) === "set" && getHeatingLimit(product) >= 20 && (
              <Link href="/kondicionery-dlya-obogreva" className="py-1 text-sm font-semibold text-[#0e7490] underline">
                Все модели с обогревом до −20&nbsp;°C и ниже
              </Link>
            )}

            <ProductDescription product={product} />

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-sm">
                <ToolOutlined className="text-[#0891b2]" />
                <div>
                  <div className="text-xs font-semibold text-[#0c1527]">Монтаж за 1 день</div>
                  <div className="text-xs text-[#64748b]">
                    Выезд и монтаж за 1 день, сама установка занимает 2–3 часа
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-sm">
                <SafetyCertificateOutlined className="text-[#0891b2]" />
                <div>
                  <div className="text-xs font-semibold text-[#0c1527]">Чистая работа</div>
                  <div className="text-xs text-[#64748b]">С пылесосом</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-sm">
                <CheckCircleOutlined className="text-[#22c55e]" />
                <div>
                  <div className="text-xs font-semibold text-[#0c1527]">Гарантия 3 года</div>
                  <div className="text-xs text-[#64748b]">Официальная</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-sm">
                <ClockCircleOutlined className="text-[#0891b2]" />
                <div>
                  <div className="text-xs font-semibold text-[#0c1527]">Выезд бесплатно</div>
                  <div className="text-xs text-[#64748b]">По Крыму</div>
                </div>
              </div>
            </div>

            <ProductSpecs product={product} />
          </div>
        </div>
        {similar.length > 0 && (
          <section className="mt-12 space-y-4">
            <h2 className="text-2xl font-bold">Похожие модели</h2>
            <ProductLinks products={similar} />
          </section>
        )}
      </div>
    </div>
  );
}
