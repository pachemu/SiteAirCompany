import type { Metadata } from "next";

import { getProducts } from "@/entities/product/api";
import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import { getHeatingLimit, getNumericPrice, getSets } from "@/entities/product/lib/product-view";
import { AREA_FAQ, LandingPage, PRICE_FAQ, landingMetadata } from "@/widgets/landing";

async function getModels() {
  const sets = getSets(await getProducts());
  return sets.filter((product) => getHeatingLimit(product) >= 20);
}

export async function generateMetadata(): Promise<Metadata> {
  const [cheapest] = await getModels();

  return landingMetadata({
    path: "/kondicionery-dlya-obogreva",
    title: "Кондиционеры на обогрев до −20 °C — купить в Крыму",
    description: `Сплит-системы Haier с обогревом до −20 и −25 °C. От ${formatProductPrice(getNumericPrice(cheapest.price))} с установкой в Симферополе и по Крыму.`,
  });
}

export default async function Page() {
  const models = await getModels();

  return (
    <LandingPage
      path="/kondicionery-dlya-obogreva"
      crumb="Обогрев зимой"
      inCatalog
      h1={"Кондиционеры для обогрева зимой до −20\u00a0°C"}
      intro={[
        "Здесь сплит-системы из нашего каталога, для которых заявлен обогрев при −20 °C и ниже. Цена указана с установкой.",
        "Чем холоднее на улице, тем меньше тепла даёт любой кондиционер, поэтому мощность берут с запасом. В степном Крыму и в горах зимы холоднее, чем на побережье: расскажите, где вы живёте.",
      ]}
      sections={[
        {
          title: "Обогрев до −25\u00a0°C",
          text: "Премиальные серии Haier Flexis и Jade.",
          products: models.filter((product) => getHeatingLimit(product) >= 25),
          view: "cards",
        },
        {
          title: "Обогрев до −20\u00a0°C",
          text: "Haier Stellar HP, Coral Expert и Coral.",
          products: models.filter((product) => getHeatingLimit(product) < 25),
          view: "cards",
        },
      ]}
      faq={[
        {
          question: "До какой температуры греют эти модели?",
          answer: "В характеристиках этих моделей заявлен обогрев до −20 °C или −25 °C. Это паспортная нижняя граница: у самой границы тепла меньше, чем в мягкую погоду.",
        },
        {
          question: "Можно ли отапливать квартиру только кондиционером?",
          answer: "Зависит от утепления, площади, окон и места. Оценим на бесплатном выезде. На сильные морозы держите основное отопление про запас.",
        },
        {
          question: "Зачем зимой кондиционер иногда перестаёт дуть тёплым?",
          answer: "Наружный блок оттаивает от инея. Это штатный режим: на несколько минут обогрев останавливается, из наружного блока может идти пар и капать вода.",
        },
        AREA_FAQ,
        PRICE_FAQ,
      ]}
    />
  );
}
