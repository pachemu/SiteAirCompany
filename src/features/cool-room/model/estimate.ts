export type RoomParams = { area: number; people: number; sunny: boolean };

export type RoomModel = { id: string; name: string; kw: number; price: number };

/** Грубая оценка: 1 кВт на 10 м², +0,1 кВт за человека сверх двух, +15% на солнце. */
export function estimateKw({ area, people, sunny }: RoomParams) {
  const base = area / 10 + Math.max(0, people - 2) * 0.1;
  return Math.round(base * (sunny ? 1.15 : 1) * 10) / 10;
}

function maxSuitableKw(kw: number) {
  return Math.max(kw * 1.3, kw + 0.8, 2.7); // меньше ~2 кВт моделей нет
}

export type Fit = "weak" | "ok" | "excess";

export function getFit(modelKw: number, needKw: number): Fit {
  if (modelKw < needKw - 0.1) return "weak";
  return modelKw > maxSuitableKw(needKw) ? "excess" : "ok";
}

/** Самые доступные модели с запасом мощности не больше 30% (минимум 0,8 кВт). */
export function pickModels(models: RoomModel[], kw: number) {
  return models
    .filter((model) => getFit(model.kw, kw) === "ok")
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);
}
