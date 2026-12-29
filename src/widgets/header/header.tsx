"use client";

import { useState } from "react";
import Link from "next/link";
import { CloseOutlined, MenuOutlined } from "@ant-design/icons";

import { LeadRequestButton } from "@/features/lead-request";
import { LANDINGS } from "@/shared/config/landings";

const NAV_LINKS = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/ustanovka-kondicionerov-simferopol", label: "Установка" },
  { href: "/about", label: "О нас" },
] as const;

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 md:px-6 md:pt-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-3 rounded-full bg-white/80 px-4 py-2.5 shadow-lg shadow-blue-900/10 backdrop-blur-md md:px-6 md:py-3">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 font-bold tracking-tight text-[#0c1527] text-sm md:text-base lg:text-lg"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0e7490] text-xs font-bold text-white">
              КК
            </span>
            <span className="truncate">Кондиционеры в Крыму</span>
          </Link>

          <nav aria-label="Основное меню" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-full px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#f1f5f9] hover:text-[#0e7490]"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LeadRequestButton
              source="header"
              className="hidden rounded-full bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-800 sm:inline-flex"
            >
              Связаться с нами
            </LeadRequestButton>

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#334155] transition-colors hover:bg-[#f1f5f9] md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            >
              {mobileOpen ? (
                <CloseOutlined className="text-lg" />
              ) : (
                <MenuOutlined className="text-lg" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Мобильное меню" className="mt-2 flex flex-col gap-1 rounded-3xl bg-white/80 p-3 shadow-lg shadow-blue-900/10 backdrop-blur-md md:hidden">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-[#334155] transition-colors hover:bg-[#f1f5f9]"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            {LANDINGS.slice(0, 2).map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-[#334155] transition-colors hover:bg-[#f1f5f9]"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            <LeadRequestButton
              source="mobile_menu"
              className="rounded-2xl bg-cyan-700 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-cyan-800"
              onClose={() => setMobileOpen(false)}
            >
              Связаться с нами
            </LeadRequestButton>
          </nav>
        )}
      </div>
    </header>
  );
}
