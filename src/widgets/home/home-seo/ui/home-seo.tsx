import Link from "next/link";

import { CoolRoom } from "@/features/cool-room";

import { getProducts } from "@/entities/product/api";
import { getNumericPrice, getProductName } from "@/entities/product/lib/product-view";
import { ProductLinks } from "@/entities/product/ui/product-links";
import { LANDINGS } from "@/shared/config/landings";
import { PHONE_HUMAN } from "@/shared/config/contacts";

const FAQ = [
  {
    question: "Что входит в цену «с установкой»?",
    answer:
      "Монтаж, доставка и пусконаладка. Блоки мультисплит-систем оцениваются отдельно, стоимость их монтажа уточняйте.",
  },
  {
    question: "Сколько времени занимает монтаж?",
    answer: "Выезд и монтаж за 1 день, сама установка занимает 2–3 часа. Работаем с пылесосом, без пыли в квартире.",
  },
  {
    question: "Вы выезжаете за пределы Симферополя?",
    answer: "Да, устанавливаем по всему Крыму, выезд на осмотр бесплатный.",
  },
  {
    question: "Как заказать кондиционер?",
    answer: `Позвоните по номеру ${PHONE_HUMAN} или напишите в Telegram.`,
  },
];

export async function HomeSeo() {
  const products = await getProducts();
  const categories = [...new Set(products.map((product) => product.category))];
  const affordable = products
    .filter((product) => product.category === "Стандарт")
    .sort((a, b) => getNumericPrice(a.price) - getNumericPrice(b.price))
    .slice(0, 8);

  // только готовые комплекты: цена включает установку
  const roomModels = products
    .filter((product) => ["Стандарт", "Премиум"].includes(product.category))
    .map((product) => ({
      id: product.id,
      name: getProductName(product),
      kw: Number.parseFloat(product.power.replace(",", ".")),
      price: getNumericPrice(product.price),
    }))
    .filter((model) => model.kw > 0 && model.price > 0);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <div className="bg-[#f8fafc] px-4 py-10 text-[#0c1527] md:px-6 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <CoolRoom models={roomModels} />

        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">Кондиционеры по типам</h2>
          <div className="flex flex-wrap gap-2">
            {LANDINGS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                className="rounded-full border border-[#0e7490] bg-[#ecfeff] px-4 py-2.5 text-sm font-semibold text-[#155e75]"
              >
                {label}
              </Link>
            ))}
            {categories.map((category) => (
              <Link
                key={category}
                href={{ pathname: "/catalog", query: { area: category } }}
                prefetch={false}
                className="rounded-full border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm font-medium hover:border-[#0e7490] hover:text-[#0e7490]"
              >
                {category}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">Недорогие сплит-системы в Симферополе</h2>
          <ProductLinks products={affordable} />
          <Link href="/catalog" className="w-fit py-2 font-semibold text-[#0e7490] underline">
            Все модели и цены в каталоге
          </Link>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">Частые вопросы об установке в Крыму</h2>
          {FAQ.map(({ question, answer }) => (
            <details key={question} className="rounded-2xl bg-white p-4 shadow-sm">
              <summary className="cursor-pointer font-semibold">{question}</summary>
              <p className="mt-2 text-sm text-[#475569]">{answer}</p>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
