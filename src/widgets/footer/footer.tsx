import Link from "next/link";
import { LeadRequestButton } from "@/features/lead-request";
import { LANDINGS } from "@/shared/config/landings";
import { EMAIL, PHONE_E164, PHONE_HUMAN } from "@/shared/config/contacts";

export function Footer() {
  return (
    <footer className="bg-[#0c1527] px-4 pb-28 pt-10 text-white md:pt-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="flex flex-col gap-4">
            <p className="m-0 text-xl font-bold">Кондиционеры в Крыму</p>
            <p className="max-w-xs text-sm text-white/70">
              Профессиональный подбор и монтаж климатических систем по всему Крыму.
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-white/60">
              Продажа и установка кондиционеров в Симферополе и Крыму. Работаем по всему Крыму. Телефон: {PHONE_HUMAN}.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <p className="m-0 font-semibold">Навигация</p>
            <nav aria-label="Разделы сайта" className="flex flex-col gap-2">
              <Link
                href="/catalog"
                className="py-1 text-sm text-white/70 transition-colors hover:text-[#22d3ee]"
              >
                Каталог товаров
              </Link>
              {LANDINGS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="py-1 text-sm text-white/70 transition-colors hover:text-[#22d3ee]"
                >
                  {label}
                </Link>
              ))}
              <Link
                href="/about"
                className="py-1 text-sm text-white/70 transition-colors hover:text-[#22d3ee]"
              >
                О нас
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <LeadRequestButton source="footer" className="min-h-11 w-fit rounded-full bg-cyan-700 px-5 text-sm font-semibold text-white! hover:bg-cyan-800">
              Связаться с нами
            </LeadRequestButton>
            <div className="flex flex-col gap-2 md:items-end">
              <a
                href={`tel:${PHONE_E164}`}
                className="text-lg font-bold text-white transition-colors hover:text-[#22d3ee]"
              >
                {PHONE_HUMAN}
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="py-1 text-sm text-white/70 transition-colors hover:text-[#22d3ee]"
              >
                {EMAIL}
              </a>
              <span className="text-sm text-white/60">
                Респ. Крым, г. Симферополь
              </span>
            </div>
          </div>
        </div>

        <div className="my-8 h-px w-full bg-white/10" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-white/60 md:flex-row">
          <span>© {new Date().getFullYear()} Кондиционеры в Крыму. ИП Ионин Алексей Иванович</span>
          <span>Кондиционеры-в-крыму.рф</span>
        </div>
      </div>
    </footer>
  );
}
