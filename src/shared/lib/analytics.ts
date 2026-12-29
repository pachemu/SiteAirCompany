export const METRIKA_ID = 109026169;

/** Идентификаторы целей типа «JavaScript-событие» в Метрике. */
export type Goal =
  | "open_lead_modal"
  | "submit_lead_form"
  | "click_telegram_lead"
  | "copy_lead_request"
  | "click_phone"
  | "click_telegram";

type Ym = (id: number, method: "reachGoal", goal: Goal, params?: object) => void;

/**
 * Безопасна всегда: пока tag.js грузится, вызовы копятся в очереди сниппета,
 * при блокировщике или без счётчика ничего не происходит.
 * В params не передавать имя и телефон клиента.
 */
export function trackGoal(name: Goal, params?: Record<string, string>) {
  try {
    (window as Window & { ym?: Ym }).ym?.(METRIKA_ID, "reachGoal", name, params);
  } catch {
    // аналитика не должна ломать сайт
  }
}
