"use client";

import { getLeadModel } from "@/entities/product/lib/product-view";
import type { Product } from "@/entities/product/model/types";
import { LeadRequestButton } from "./lead-request-button";

export function ProductLeadButton({ product, source }: { product: Product; source: string }) {
  return (
    <LeadRequestButton
      source={source}
      defaultModel={getLeadModel(product)}
      className="min-h-11 w-full rounded-xl bg-[#ecfeff] px-3 text-sm font-semibold text-[#155e75] hover:bg-[#cffafe]"
    >
      Заявка на эту модель
    </LeadRequestButton>
  );
}
