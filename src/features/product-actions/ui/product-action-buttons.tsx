"use client";

import { Button } from "antd";
import { ShoppingCart, Phone } from "lucide-react";

import { PHONE_E164, TELEGRAM_LINK } from "@/shared/config/contacts";

export function ProductActionButtons({ buyLabel = "Купить с установкой" }: { buyLabel?: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        type="primary"
        size="large"
        icon={<ShoppingCart className="h-4 w-4" />}
        className="!flex-auto !rounded-xl !bg-[#0e7490] !border-[#0e7490] !text-white !font-semibold hover:!bg-[#155e75]"
        href={TELEGRAM_LINK}
        target="_blank"
        rel="noopener noreferrer"
      >
        {buyLabel}
      </Button>
      <Button
        size="large"
        icon={<Phone className="h-4 w-4" />}
        className="!flex-auto !rounded-xl !border-[#e2e8f0] !text-[#334155] hover:!border-[#0e7490] hover:!text-[#0e7490]"
        href={`tel:${PHONE_E164}`}
      >
        Позвонить
      </Button>
    </div>
  );
}
