import type { Metadata } from "next";

import { HomeHero } from "@/widgets/home/home-hero";
import { HomeSeo } from "@/widgets/home/home-seo";
import { BRAND_NAME, OG_IMAGE } from "@/shared/config/site";

export const metadata: Metadata = {
  title: "Купить кондиционер в Симферополе | Цены на кондиционеры в Крыму",
  description:
    "Кондиционеры Haier и HEC в Симферополе: цены с установкой, подбор мощности, монтаж по всему Крыму, официальная гарантия. Звоните!",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Купить кондиционер в Симферополе",
    description: "Продажа и установка кондиционеров в Симферополе и Крыму.",
    url: "/",
    siteName: BRAND_NAME,
    images: [OG_IMAGE],
    locale: "ru_RU",
    type: "website",
  },
};

export default function Home() {
  return (
    <>
      <div className="on-dark relative bg-gradient-to-br from-cyan-700 via-cyan-700 to-blue-700">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-sky-400/10 blur-2xl" />
        </div>

        <div className="relative">
          <HomeHero />
        </div>
      </div>
      <HomeSeo />
    </>
  );
}
