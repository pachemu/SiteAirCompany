export type Lead = {
  name: string;
  phone: string;
  model: string;
  comment: string;
};

export function buildLeadText({ name, phone, model, comment }: Lead) {
  return [
    "Заявка с сайта «Кондиционеры в Крыму»",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    model && `Площадь/модель: ${model}`,
    comment && `Комментарий: ${comment}`,
  ]
    .filter(Boolean)
    .join("\n");
}
