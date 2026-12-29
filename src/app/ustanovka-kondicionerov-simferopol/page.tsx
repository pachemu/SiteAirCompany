import { getProducts } from "@/entities/product/api";
import { getSets } from "@/entities/product/lib/product-view";
import { PHONE_HUMAN } from "@/shared/config/contacts";
import { AREA_FAQ, LandingPage, PRICE_FAQ, landingMetadata } from "@/widgets/landing";

export const metadata = landingMetadata({
  path: "/ustanovka-kondicionerov-simferopol",
  title: "Установка кондиционеров в Симферополе и по Крыму",
  description: `Монтаж за 2–3 часа, с пылесосом, без пыли в квартире. Бесплатный выезд на осмотр по Симферополю и Крыму. Звоните: ${PHONE_HUMAN}.`,
});

export default async function Page() {
  const sets = getSets(await getProducts());
  const groups = [...new Set(sets.map((product) => product.category))];

  return (
    <LandingPage
      path="/ustanovka-kondicionerov-simferopol"
      crumb="Установка"
      h1="Установка кондиционеров в Симферополе"
      intro={[
        "Приезжаем на бесплатный осмотр, подбираем мощность и место, доставляем и монтируем. Выезд и монтаж за 1 день, сама установка занимает 2–3 часа.",
        "Работаем с пылесосом, без пыли в квартире. Выезжаем по Симферополю и всему Крыму.",
      ]}
      sections={groups.map((category) => {
        const products = sets.filter((product) => product.category === category);
        return {
          title: `Сплит-системы с установкой: ${category}`,
          text: `Моделей: ${products.length}. Цена включает монтаж.`,
          products,
          view: "links" as const,
        };
      })}
      faq={[
        {
          question: "Сколько времени занимает монтаж?",
          answer: "Выезд и монтаж за 1 день, сама установка занимает 2–3 часа.",
        },
        {
          question: "Будет ли пыль и грязь?",
          answer: "Работаем с пылесосом, без пыли в квартире.",
        },
        {
          question: "Вы выезжаете за пределы Симферополя?",
          answer: "Да, устанавливаем по всему Крыму, выезд на осмотр бесплатный.",
        },
        {
          question: "Какая гарантия?",
          answer: "Официальная гарантия 3 года.",
        },
        PRICE_FAQ,
        AREA_FAQ,
      ]}
    />
  );
}
