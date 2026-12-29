"use client";

import { LeadRequestButton } from "@/features/lead-request";
import { PHONE_E164 } from "@/shared/config/contacts";

/** Модель текущей карточки товара, если мы на ней. */
function getPageModel() {
  return document.querySelector<HTMLElement>("[data-lead-model]")?.dataset.leadModel;
}

export function MobileCta() {
  return (
    <nav
      aria-label="Быстрая связь"
      className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-[#cbd5e1] bg-white/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
    >
      <a
        href={`tel:${PHONE_E164}`}
        className="flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#0e7490] text-sm font-semibold text-[#0e7490]!"
      >
        Позвонить
      </a>
      <LeadRequestButton
        source="sticky_bar"
        getDefaultModel={getPageModel}
        className="min-h-12 flex-1 rounded-xl bg-cyan-700 text-sm font-semibold text-white hover:bg-cyan-800"
      >
        Заявка
      </LeadRequestButton>
    </nav>
  );
}
