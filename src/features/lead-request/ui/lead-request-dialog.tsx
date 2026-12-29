"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";

import { TELEGRAM_LINK } from "@/shared/config/contacts";
import { trackGoal } from "@/shared/lib/analytics";
import { buildLeadText } from "../model/lead-text";

const FIELD =
  "mt-1 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2.5 text-base text-[#0c1527] focus:border-[#0e7490] focus:outline-2 focus:outline-[#0e7490]/30";
const PRIMARY =
  "flex min-h-12 w-full items-center justify-center rounded-xl bg-cyan-700 px-4 text-sm font-semibold text-white hover:bg-cyan-800";
const SECONDARY =
  "flex min-h-12 w-full items-center justify-center rounded-xl border border-[#cbd5e1] px-4 text-sm font-semibold text-[#0c1527] hover:border-[#0e7490]";

export function LeadRequestDialog({
  onClose,
  defaultModel,
  source,
}: {
  onClose: () => void;
  source: string;
  defaultModel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    trackGoal("submit_lead_form", { source });
    setText(
      buildLeadText({
        name: get("name"),
        phone: get("phone"),
        model: get("model"),
        comment: get("comment"),
      }),
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("done");
      trackGoal("copy_lead_request", { source });
    } catch {
      setCopyState("failed");
    }
  }

  // портал: кнопка живёт в шапке, окно не должно наследовать её стили
  return createPortal(
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-labelledby="lead-title"
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl bg-white p-0 text-left text-[#0c1527] shadow-2xl backdrop:bg-[#0c1527]/60"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="lead-title" className="text-xl font-bold">
            {text ? "Заявка готова" : "Оставить заявку"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl leading-none text-[#475569] hover:bg-[#f1f5f9]"
          >
            ×
          </button>
        </div>

        {text ? (
          <div className="space-y-3">
            <p className="text-sm text-[#475569]">
              Заявка ещё не отправлена. Откройте Telegram и нажмите «Отправить»
              в чате.
            </p>
            <pre className="ym-hide-content whitespace-pre-wrap break-words rounded-xl bg-[#f1f5f9] p-3 font-sans text-sm">
              {text}
            </pre>
            <a
              href={`${TELEGRAM_LINK}?text=${encodeURIComponent(text)}`}
              target="_blank"
              data-goal="click_telegram_lead"
              onClick={() => trackGoal("click_telegram_lead", { source })}
              rel="noopener noreferrer"
              className={`${PRIMARY} text-white!`}
            >
              Отправить в Telegram
            </a>
            <button type="button" onClick={copy} className={SECONDARY}>
              {copyState === "done" ? "Скопировано" : "Скопировать заявку"}
            </button>
            <p role="status" className="text-sm text-[#475569]">
              {copyState === "failed" &&
                "Не получилось скопировать. Выделите текст выше вручную."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block text-sm font-medium">
              Имя*
              <input name="name" required maxLength={60} autoComplete="name" pattern=".*\S.*" className={`${FIELD} ym-disable-keys`} />
            </label>
            <label className="block text-sm font-medium">
              Телефон*
              <input
                name="phone"
                type="tel"
                required
                maxLength={20}
                autoComplete="tel"
                pattern="\+?[0-9 \(\)\-]{10,20}"
                title="Не меньше 10 знаков: цифры, пробелы, скобки, дефис"
                placeholder="+7 (978) 000-00-00"
                className={`${FIELD} ym-disable-keys`}
              />
            </label>
            <label className="block text-sm font-medium">
              Площадь / модель
              <input name="model" defaultValue={defaultModel} maxLength={200} className={FIELD} />
            </label>
            <label className="block text-sm font-medium">
              Комментарий
              <textarea name="comment" rows={3} maxLength={500} className={`${FIELD} ym-disable-keys`} />
            </label>
            <button type="submit" className={PRIMARY}>
              Сформировать заявку
            </button>
          </form>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
