"use client";

import Link from "next/link";
import { useState } from "react";

import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import { LeadRequestButton } from "@/features/lead-request";
import { estimateKw, pickModels, type RoomModel } from "../model/estimate";
import { RoomScene } from "./room-scene";

export function CoolRoom({ models }: { models: RoomModel[] }) {
  const [area, setArea] = useState(25);
  const [people, setPeople] = useState(2);
  const [sunny, setSunny] = useState(true);

  const kw = estimateKw({ area, people, sunny });
  const picks = pickModels(models, kw);
  const kwText = kw.toLocaleString("ru-RU");

  return (
    <section id="podbor" className="scroll-mt-28 rounded-3xl bg-white p-4 shadow-sm md:p-6">
      <h2 className="text-2xl font-bold">Примерьте кондиционер к своей комнате</h2>
      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <RoomScene area={area} people={people} sunny={sunny} />
          <label className="block text-sm font-medium">
            Площадь: {area} м²
            <input type="range" min={10} max={70} value={area} onChange={(e) => setArea(Number(e.target.value))} className="h-10 w-full accent-cyan-700" />
          </label>
          <label className="block text-sm font-medium">
            Людей в комнате: {people}
            <input type="range" min={1} max={6} value={people} onChange={(e) => setPeople(Number(e.target.value))} className="h-10 w-full accent-cyan-700" />
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={sunny} onChange={(e) => setSunny(e.target.checked)} className="h-5 w-5 accent-cyan-700" />
            Солнечная сторона
          </label>
        </div>

        <div className="space-y-3">
          <p role="status" className="rounded-2xl bg-[#f1f5f9] p-4">
            Нужно примерно <strong className="text-2xl text-[#0e7490]">{kwText} кВт</strong>
            <span className="mt-1 block text-xs text-[#475569]">
              Это грубая оценка. Точную мощность подберём на месте.
            </span>
          </p>
          {picks.length === 0 && (
            <p className="text-sm text-[#475569]">
              Готовой модели под такие условия нет. Оставьте заявку, подберём вручную.
            </p>
          )}
          {picks.map((model) => (
            <div key={model.id} className="rounded-2xl border border-[#cbd5e1] p-3 text-sm">
              <Link href={`/catalog/${model.id}`} prefetch={false} className="block hover:text-[#0e7490]">
                <span className="block break-words underline">{model.name}</span>
                <span className="font-bold">
                  {model.kw.toLocaleString("ru-RU")} кВт · {formatProductPrice(model.price)} с установкой
                </span>
              </Link>
              <LeadRequestButton
                source="room_picker"
                defaultModel={`${model.name}, ${formatProductPrice(model.price)} (с установкой); комната ${area} м²`}
                className="mt-2 min-h-11 w-full rounded-xl bg-[#ecfeff] px-3 font-semibold text-[#155e75] hover:bg-[#cffafe]"
              >
                Заявка на эту модель
              </LeadRequestButton>
            </div>
          ))}
          <LeadRequestButton
            source="room_picker"
            defaultModel={`Комната ${area} м², нужно около ${kwText} кВт`}
            className="min-h-12 w-full rounded-xl bg-cyan-700 px-4 text-sm font-semibold text-white hover:bg-cyan-800"
          >
            Заявка на подбор
          </LeadRequestButton>
        </div>
      </div>
    </section>
  );
}
