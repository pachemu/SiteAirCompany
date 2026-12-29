import type { Metadata } from "next";

import { getProducts } from "@/entities/product/api";
import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import { getCoolingKw, getNumericPrice, getSets, isInverter } from "@/entities/product/lib/product-view";
import { AREA_FAQ, LandingPage, PRICE_FAQ, landingMetadata } from "@/widgets/landing";

async function getModels() {
  return getSets(await getProducts()).filter(isInverter);
}

export async function generateMetadata(): Promise<Metadata> {
  const [cheapest] = await getModels();

  return landingMetadata({
    path: "/invertornye-kondicionery",
    title: "Инверторные кондиционеры в Симферополе — цены с установкой",
    description: `Инверторные сплит-системы Haier и HEC от ${formatProductPrice(getNumericPrice(cheapest.price))} с установкой. Монтаж в Симферополе и по всему Крыму.`,
  });
}

export default async function Page() {
  const models = await getModels();

  return (
    <LandingPage
      path="/invertornye-kondicionery"
      crumb="Инверторные"
      inCatalog
      h1="Инверторные кондиционеры в Симферополе"
      intro={[
        "Инвертор плавно меняет обороты компрессора и держит температуру без частых включений и выключений. При долгой работе это обычно тише и экономнее, чем on/off.",
        "Здесь комплекты из каталога, у которых инверторный компрессор указан в названии серии или в описании. Цена указана с установкой.",
      ]}
      sections={[
        {
          title: "Для спальни и небольшой комнаты (до 2,9 кВт)",
          products: models.filter((product) => getCoolingKw(product) <= 2.9),
          view: "cards",
        },
        {
          title: "Для гостиной и больших помещений (от 3 кВт)",
          products: models.filter((product) => getCoolingKw(product) > 2.9),
          view: "cards",
        },
      ]}
      faq={[
        {
          question: "Чем инверторный кондиционер отличается от обычного?",
          answer: "Обычный (on/off) включает компрессор на полную и выключает его. Инверторный меняет обороты и поддерживает температуру ровнее.",
        },
        {
          question: "Стоит ли переплачивать за инвертор?",
          answer: "Если кондиционер будет работать подолгу, летом каждый день или ещё и на обогрев, обычно да. Для редкого использования можно взять on/off.",
        },
        AREA_FAQ,
        PRICE_FAQ,
      ]}
    />
  );
}
