"use client";

import Link from "next/link";
import { useState } from "react";

import { LeadRequestButton } from "@/features/lead-request";
import { estimateKw, getFit, type Fit } from "../model/estimate";

const VERDICT: Record<Fit, string> = {
  ok: "Эта модель подходит по мощности.",
  weak: "Мощности этой модели может не хватить.",
  excess: "Запас большой: возможно, хватит модели поменьше.",
};

export function RoomFit({ modelKw, leadModel }: { modelKw: number; leadModel: string }) {
  const [area, setArea] = useState(20);
  const [sunny, setSunny] = useState(true);
  const need = estimateKw({ area, people: 2, sunny });

  return (
    <section aria-labelledby="room-fit" className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <h2 id="room-fit" className="text-lg font-bold">Рассчитать под мою комнату</h2>
      <label className="block text-sm font-medium">
        Площадь: {area} м²
        <input type="range" min={10} max={70} value={area} onChange={(e) => setArea(Number(e.target.value))} className="h-10 w-full accent-cyan-700" />
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={sunny} onChange={(e) => setSunny(e.target.checked)} className="h-5 w-5 accent-cyan-700" />
        Солнечная сторона
      </label>
      <p role="status" className="rounded-xl bg-[#f1f5f9] p-3 text-sm">
        Нужно примерно <strong>{need.toLocaleString("ru-RU")} кВт</strong>, здесь{" "}
        <strong>{modelKw.toLocaleString("ru-RU")} кВт</strong>. {VERDICT[getFit(modelKw, need)]}
      </p>
      <LeadRequestButton
        source="product_fit"
        defaultModel={`${leadModel}; комната ${area} м²`}
        className="min-h-12 w-full rounded-xl bg-cyan-700 px-4 text-sm font-semibold text-white hover:bg-cyan-800"
      >
        Заявка на эту модель
      </LeadRequestButton>
      <Link href="/#podbor" className="block py-1 text-center text-sm font-semibold text-[#0e7490] underline">
        Подобрать другую модель по площади
      </Link>
    </section>
  );
}
