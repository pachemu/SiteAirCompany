"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CloseOutlined,
  ThunderboltOutlined,
  ExpandOutlined,
  ShrinkOutlined,
} from "@ant-design/icons";

import type { Product } from "@/entities/product";
import {
  getHeatingLimit,
  getLeadModel,
  getPriceLabel,
  getProductKind,
  isInverter,
} from "@/entities/product/lib/product-view";
import { formatProductPrice } from "@/entities/product/lib/format-product-price";
import { LeadRequestButton } from "@/features/lead-request";
import { PHONE_E164 } from "@/shared/config/contacts";

type Step = "rooms" | "area" | "silence" | "winter" | "budget" | "results";

type RoomsOption = "one" | "multi";
type AreaOption = "small" | "medium" | "large";
type SilenceOption = "quiet" | "any";
type WinterOption = "yes" | "no";
type BudgetOption = "cheap" | "optimal" | "premium";

const ROOMS: { value: RoomsOption; label: string; desc: string }[] = [
  { value: "one", label: "Одну комнату", desc: "Сплит-система" },
  { value: "multi", label: "Две и более", desc: "Мультисплит" },
];

const AREAS: { value: AreaOption; label: string; desc: string }[] = [
  { value: "small", label: "До 20–25 кв.м.", desc: "Небольшая комната" },
  { value: "medium", label: "До 35 кв.м.", desc: "Среднее помещение" },
  { value: "large", label: "Большой зал (50+ кв.м.)", desc: "Студия / офис" },
];

const SILENCE: { value: SilenceOption; label: string; desc: string }[] = [
  { value: "quiet", label: "Нужна тишина", desc: "Спальня / детская" },
  { value: "any", label: "Обычное помещение", desc: "Зал / офис" },
];

const WINTER: { value: WinterOption; label: string; desc: string }[] = [
  { value: "yes", label: "Да, в сильные морозы", desc: "Инвертор с подогревом" },
  { value: "no", label: "Нет, только летом", desc: "Любые модели" },
];

const BUDGET: { value: BudgetOption; label: string; desc: string }[] = [
  { value: "cheap", label: "Максимально недорого", desc: "Самые доступные" },
  { value: "optimal", label: "Оптимальный баланс", desc: "Цена / Качество" },
  { value: "premium", label: "Премиум / Топ-качество", desc: "Топовые линейки" },
];

function parsePrice(p: number | string): number {
  return typeof p === "number" ? p : Number(String(p).replace(/[^0-9]/g, "")) || 0;
}

function parsePower(power: string): number | null {
  const m = power.replace(",", ".").match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function isHighEnergy(ec: string): boolean {
  const low = ec.toLowerCase();
  return low.includes("a++") || low.includes("а++") || low === "a" || low === "а";
}

type Answers = {
  rooms: RoomsOption;
  area: AreaOption;
  silence: SilenceOption;
  winter: WinterOption;
  budget: BudgetOption;
};

type Selection = { products: Product[]; note: string };

/** Ответы на время перезагрузки после сбоя загрузки данных. */
const RESUME_KEY = "calc-resume";

/** Что человек выбрал: уходит в заявку, когда подходящей модели нет. */
function describeAnswers({ rooms, area, winter }: Partial<Answers>): string {
  return [
    "Подбор на сайте",
    ROOMS.find((o) => o.value === rooms)?.label.toLowerCase(),
    AREAS.find((o) => o.value === area)?.label,
    winter === "yes" ? "нужен обогрев зимой" : "",
  ]
    .filter(Boolean)
    .join(", ");
}

function filterProducts(all: Product[], { rooms, area, silence, winter, budget }: Answers): Selection {
  // для нескольких комнат предлагаем внутренние блоки, наружный считает менеджер
  let list = all.filter((p) =>
    rooms === "multi"
      ? p.category === "Мультисплит" && getProductKind(p) === "indoor"
      : getProductKind(p) === "set",
  );
  const notes =
    rooms === "multi"
      ? ["Это внутренние блоки, цена за один. Наружный блок и монтаж посчитаем по числу комнат."]
      : [];

  list = list.filter((p) => {
    const pw = parsePower(p.power);
    if (pw === null) return true;
    if (area === "small") return pw <= 3.5;
    if (area === "medium") return pw <= 6;
    return pw > 4;
  });

  if (winter === "yes") {
    // сначала модели с заявленным обогревом до −20 °C, иначе инверторы
    const frost = list.filter((p) => getHeatingLimit(p) >= 20);
    const inv = list.filter((p) => isInverter(p));
    if (frost.length > 0) {
      list = frost;
      notes.push("Показаны только модели с заявленным обогревом до −20\u00a0°C и ниже.");
    } else {
      if (inv.length > 0) list = inv;
      notes.push("В этом размере нет моделей с заявленным обогревом до −20\u00a0°C. Уточните режим зимой по телефону.");
    }
  }

  if (silence === "quiet") {
    const quiet = list.filter((p) => isHighEnergy(p.energyClass) || isInverter(p));
    if (quiet.length > 0) list = quiet;
  }

  const note = notes.join(" ");
  const sorted = [...list].sort((a, b) => parsePrice(a.price) - parsePrice(b.price));

  if (budget === "cheap") return { products: sorted.slice(0, 4), note };

  if (budget === "premium") {
    const prem = sorted.filter(
      (p) => parsePrice(p.price) >= 50000 || isHighEnergy(p.energyClass),
    );
    return { products: prem.length > 0 ? prem.slice(0, 4) : sorted.slice(-4).reverse(), note };
  }

  const mid = Math.floor(sorted.length / 3);
  const slice = sorted.slice(mid, mid + 4);
  return { products: slice.length > 0 ? slice : sorted.slice(0, 4), note };
}

/** Выход из тупика: заявка, звонок или весь каталог. */
function HelpActions({ summary, onNavigate }: { summary: string; onNavigate: () => void }) {
  return (
    <div className="mt-4 flex flex-col gap-2">
      <LeadRequestButton
        source="calculator"
        defaultModel={summary}
        className="min-h-11 w-full rounded-xl bg-cyan-700 px-3 text-sm font-semibold text-white hover:bg-cyan-800"
      >
        Оставить заявку на подбор
      </LeadRequestButton>
      <a href={`tel:${PHONE_E164}`} className="flex min-h-11 items-center justify-center rounded-xl border border-white/20 text-sm font-semibold text-white!">
        Позвонить
      </a>
      <Link href="/catalog" prefetch={false} onClick={onNavigate} className="py-2 text-center text-sm font-medium text-cyan-300! underline">
        Открыть весь каталог
      </Link>
    </div>
  );
}

function Header({ n, total, title, sub }: { n: number; total: number; title: string; sub: string }) {
  return (
    <div className="mb-5 text-center">
      <div className="mb-3 flex justify-center gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className={`h-1 w-7 rounded-full transition-colors ${i < n ? "bg-cyan-400" : "bg-white/15"}`} />
        ))}
      </div>
      <h2 className="m-0 mb-1 text-xl font-bold text-white md:text-2xl">{title}</h2>
      <p className="m-0 text-xs text-zinc-400">{sub}</p>
    </div>
  );
}

function Btn({ label, desc, onClick }: { label: string; desc: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full flex-col items-center gap-0.5 rounded-2xl border border-white/15 bg-white/8 px-5 py-3.5 text-center transition-all hover:border-cyan-400/50 hover:bg-white/15 active:scale-[0.97]"
    >
      <span className="text-base font-semibold text-white">{label}</span>
      <span className="text-xs text-zinc-400">{desc}</span>
    </button>
  );
}

function Card({ p, onNavigate }: { p: Product; onNavigate: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/15 bg-white/8 p-5 text-center">
      <span className="rounded-full bg-cyan-400/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
        {p.category}
      </span>
      <h3 className="m-0 text-base font-bold text-white">
        <Link href={`/catalog/${p.id}`} prefetch={false} onClick={onNavigate} className="text-white! underline">
          {p.brand} {p.series}
        </Link>
      </h3>
      <p className="m-0 break-all text-xs text-zinc-400">{p.model}</p>
      <div className="flex w-full flex-col gap-1.5 text-xs">
        <div className="flex items-center justify-between text-zinc-300">
          <span>Мощность</span>
          <span className="font-medium text-white">{p.power}</span>
        </div>
        <div className="flex items-center justify-between text-zinc-300">
          <span>Энергокласс</span>
          <span className="font-medium text-white">{p.energyClass || "—"}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-zinc-300">
          <span className="text-left">{getPriceLabel(p)}</span>
          <span className="font-medium text-white">
            {formatProductPrice(p.price)}
          </span>
        </div>
      </div>
      <LeadRequestButton
        source="calculator"
        defaultModel={getLeadModel(p)}
        className="mt-auto min-h-11 w-full rounded-xl bg-cyan-700 px-3 text-sm font-semibold text-white hover:bg-cyan-800"
      >
        Заявка на эту модель
      </LeadRequestButton>
      <a href={`tel:${PHONE_E164}`} className="py-1 text-sm font-medium text-cyan-300!">
        Позвонить
      </a>
    </div>
  );
}

export function AcCalculator() {
  const [isOpen, setIsOpen] = useState(false);
  const [fs, setFs] = useState(false);
  const [step, setStep] = useState<Step>("rooms");
  const [rooms, setRooms] = useState<RoomsOption | null>(null);
  const [area, setArea] = useState<AreaOption | null>(null);
  const [silence, setSilence] = useState<SilenceOption | null>(null);
  const [winter, setWinter] = useState<WinterOption | null>(null);
  const [results, setResults] = useState<Selection>({ products: [], note: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const request = useRef(0); // ответ, пришедший после сброса, игнорируется

  const reset = () => {
    setStep("rooms");
    setRooms(null);
    setArea(null);
    setSilence(null);
    setWinter(null);
    setResults({ products: [], note: "" });
    setStatus("idle");
    request.current += 1;
  };

  const close = () => { setIsOpen(false); setFs(false); reset(); };

  const answers = { rooms: rooms ?? undefined, area: area ?? undefined, winter: winter ?? undefined };

  // база товаров (~240 КБ) грузится только при подборе, а не на каждой странице
  const showResults = async (value: BudgetOption) => {
    const id = ++request.current;
    setStatus("loading");
    try {
      const { default: data } = await import("@/entities/product/model/products.data.json");
      if (id !== request.current) return;
      const selected = { rooms: rooms!, area: area!, silence: silence!, winter: winter!, budget: value };
      setResults(filterProducts(data as Product[], selected));
      setStatus("idle");
      setStep("results");
    } catch {
      if (id === request.current) setStatus("error");
    }
  };

  // сборщик запоминает неудачную загрузку чанка, поэтому повтор идёт через перезагрузку
  const retry = () => {
    try {
      sessionStorage.setItem(RESUME_KEY, JSON.stringify({ rooms, area, silence, winter }));
    } catch {
      // без хранилища просто перезагрузим страницу
    }
    window.location.reload();
  };

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(RESUME_KEY);
      if (!saved) return;
      sessionStorage.removeItem(RESUME_KEY);
      const last = JSON.parse(saved) as Partial<Answers>;
      if (!last.rooms || !last.area || !last.silence || !last.winter) return;
      setRooms(last.rooms);
      setArea(last.area);
      setSilence(last.silence);
      setWinter(last.winter);
      setStep("budget");
      setIsOpen(true);
    } catch {
      // нет доступа к хранилищу или битое значение: калькулятор просто закрыт
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Escape в окне заявки не должен закрывать и сбрасывать подбор
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-700 text-white shadow-lg shadow-cyan-700/40 transition-all hover:bg-cyan-800 hover:scale-105 active:scale-95 md:bottom-6 md:right-6"
        aria-label="Подобрать кондиционер"
      >
        <ThunderboltOutlined className="text-xl text-white" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] pointer-events-none">
          <div className={`absolute bottom-0 right-0 flex flex-col overflow-hidden border-l border-t border-white/15 bg-[#0c1527]/95 shadow-2xl backdrop-blur-md transition-all duration-300 pointer-events-auto ${
            fs ? "inset-0" : "max-h-[80vh] w-full sm:w-[420px] sm:rounded-tl-3xl"
          }`}>
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ThunderboltOutlined className="text-cyan-400" />
                <span className="text-sm font-semibold text-white">Подбор кондиционера</span>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setFs(!fs)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label={fs ? "Свернуть" : "Развернуть"}>
                  {fs ? <ShrinkOutlined className="text-zinc-300" /> : <ExpandOutlined className="text-zinc-300" />}
                </button>
                <button type="button" onClick={close}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Закрыть">
                  <CloseOutlined className="text-zinc-300" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {step === "rooms" && (
                <div>
                  <Header n={1} total={5} title="Сколько комнат охлаждаем?" sub="От этого зависит тип системы" />
                  <div className="grid grid-cols-1 gap-2">
                    {ROOMS.map((o) => <Btn key={o.value} label={o.label} desc={o.desc} onClick={() => { setRooms(o.value); setStep("area"); }} />)}
                  </div>
                </div>
              )}

              {step === "area" && (
                <div>
                  <Header n={2} total={5} title="Какая площадь (примерно)?" sub="Подберём нужную мощность" />
                  <div className="grid grid-cols-1 gap-2">
                    {AREAS.map((o) => <Btn key={o.value} label={o.label} desc={o.desc} onClick={() => { setArea(o.value); setStep("silence"); }} />)}
                  </div>
                </div>
              )}

              {step === "silence" && (
                <div>
                  <Header n={3} total={5} title="Где вешаем кондиционер?" sub="Важна ли тишина?" />
                  <div className="grid grid-cols-1 gap-2">
                    {SILENCE.map((o) => <Btn key={o.value} label={o.label} desc={o.desc} onClick={() => { setSilence(o.value); setStep("winter"); }} />)}
                  </div>
                </div>
              )}

              {step === "winter" && (
                <div>
                  <Header n={4} total={5} title="Будем греться зимой?" sub="Нужен ли обогрев" />
                  <div className="grid grid-cols-1 gap-2">
                    {WINTER.map((o) => <Btn key={o.value} label={o.label} desc={o.desc} onClick={() => { setWinter(o.value); setStep("budget"); }} />)}
                  </div>
                </div>
              )}

              {step === "budget" && status !== "error" && (
                <div>
                  <Header n={5} total={5} title="Какой бюджет в приоритете?" sub="Подберём по цене и качеству" />
                  <p role="status" className="m-0 mb-2 min-h-5 text-center text-sm text-cyan-300">
                    {status === "loading" ? "Загружаем модели…" : ""}
                  </p>
                  <div className={`grid grid-cols-1 gap-2 ${status === "loading" ? "pointer-events-none opacity-60" : ""}`}>
                    {BUDGET.map((o) => (
                      <Btn key={o.value} label={o.label} desc={o.desc} onClick={() => void showResults(o.value)} />
                    ))}
                  </div>
                </div>
              )}

              {step === "budget" && status === "error" && (
                <div role="alert" className="text-center">
                  <h2 className="m-0 mb-1 text-xl font-bold text-white">Не удалось загрузить модели</h2>
                  <p className="m-0 text-sm text-zinc-300">Проверьте интернет и повторите. Можно сразу оставить заявку.</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-4 min-h-11 w-full rounded-xl border border-cyan-400/60 text-sm font-semibold text-white"
                  >
                    Обновить и повторить
                  </button>
                  <HelpActions summary={describeAnswers(answers)} onNavigate={() => setIsOpen(false)} />
                </div>
              )}

              {step === "results" && (
                <div>
                  <Header
                    n={5}
                    total={5}
                    title={results.products.length ? "Идеальные варианты для вас" : "Ничего не подобралось"}
                    sub={results.products.length ? `Моделей: ${results.products.length}` : "Измените ответы или напишите нам: подберём вручную"}
                  />
                  {results.note && <p className="m-0 mb-4 text-center text-xs text-zinc-300">{results.note}</p>}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {results.products.map((p) => <Card key={p.id} p={p} onNavigate={() => setIsOpen(false)} />)}
                  </div>
                  {results.products.length === 0 && (
                    <HelpActions summary={describeAnswers(answers)} onNavigate={() => setIsOpen(false)} />
                  )}
                  <div className="mt-6 text-center">
                    <button type="button" onClick={reset}
                      className="rounded-full border border-white/20 bg-white/5 px-6 py-2.5 text-sm font-medium text-zinc-300! transition-colors hover:bg-white/10 hover:text-white!">
                      Начать заново
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
