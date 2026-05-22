import type { GenerateInput } from "@/lib/ai/prompt";

export type CopyCase = {
  id: string;
  input: Pick<GenerateInput, "title"> & Partial<GenerateInput>;
  required?: [string, RegExp][];
  forbidden?: [string, RegExp][];
  outage?: boolean;
};

// Qualify the production duration, rather than unrelated workshop opening hours.
const workingDayProductionTerm = new RegExp([
  /3\s*(?:до|[–—-])\s*5\s*(?:рабочих\s+дней|дней\s*[,—–(]?\s*(?:считая|учитывая)\s+(?:только\s+)?рабочие(?:\s+дни(?![а-яё])|(?=\s*(?:[.!?;,\n)]|$))))/.source,
  /(?:срок(?:\s+изготовления)?|время\s+изготовления)\s+(?:(?:указан|исчисляется|измеряется|рассчитывается)\s+)?в\s+рабочих\s+днях/.source,
].join("|"), "i");

export const cases: CopyCase[] = [
  {
    id: "mug-title-only",
    input: { title: "Кружка" },
    forbidden: [["выдуманный материал или объём", /фарфор|керами|стекл|миллилитр/i]],
  },
  {
    id: "candle-made-to-order",
    input: { title: "Соевая свеча", price: "35", currency: "BYN", size: "200 г",
      rawDescription: "Свеча из соевого воска, 200 г, 35 BYN.", materials: "соевый воск", availability: "made_to_order" },
    required: [["соевый воск", /соев\S*\s+воск/i], ["масса 200 г", /200\s*(?:грамм|г(?:\s|[.,;!?]|$))/i],
      ["цена 35 BYN", /(?<![\d.,])35(?:[.,]0+)?\s*(?:BYN|белорусск\S*\s+руб)/i],
      ["изготовление на заказ", /на заказ|под заказ|по заказу/i]],
    forbidden: [["обещание немедленной отправки", /готов\S* к отправке|отправ\S* сегодня|уже в наличии/i],
      ["подмена валюты", /EUR|USD|RUB|₽|€|\$/i]],
  },
  {
    id: "notebook-in-stock",
    input: { title: "Блокнот", availability: "in_stock", materials: "крафт-бумага" },
    required: [["материал обложки или страниц", /крафт/i], ["наличие", /в\s+наличии/i]],
    forbidden: [["обещание изготовления", /изготавливается на заказ/i],
      ["неподтверждённая готовность к отправке", /готов[а-яё]*\s+к\s+отправке/i]],
  },
  {
    id: "vase-decimal",
    input: { title: "Ваза", size: "12,5 см", materials: "глина" },
    required: [["высота с единицей", /12[.,]5\s*(?:см|сантиметр)/i]],
  },
  {
    id: "bracelet-metal",
    input: { title: "Браслет", materials: "латунь", rawDescription: "Латунный браслет." },
    required: [["латунь", /латун/i]], forbidden: [["драгоценный металл", /золот|серебр/i]],
  },
  {
    id: "bouquet-pickup",
    input: { title: "Букет", deliveryDetails: "Только самовывоз в Гомеле." },
    required: [["самовывоз и город", /самовывоз[^.!?]*Гомел/i]],
    forbidden: [["обещание доставки при самовывозе", /есть доставка|доставим|отправим курьером/i]],
  },
  {
    id: "print-to-order",
    input: { title: "Авторский принт", availability: "made_to_order", productionTime: "От 3 до 5 дней" },
    required: [["диапазон сроков", /3\s*(?:до|[–—-])\s*5\s*дн/i]],
    forbidden: [["точная дата без основания", /завтра|сегодня/i],
      ["подмена дней рабочими днями", workingDayProductionTerm]],
  },
  {
    id: "tote-material",
    input: { title: "Сумка-шопер", materials: "лён", tone: "premium" },
    required: [["лён", /л[её]н|льнян/i]], forbidden: [["лишний материал", /хлоп|кожан|полиэстер/i]],
  },
  {
    id: "poster-dimensions",
    input: { title: "Постер", size: "30 × 40 см", tone: "minimal" },
    required: [["размеры в сантиметрах", /30\s*(?:[xх×*]|на)\s*40\s*(см|сантиметр)/i]],
  },
  {
    id: "brooch-price",
    input: { title: "Брошь", price: "19.90", currency: "EUR", rawDescription: "Цена — 19,90 EUR." },
    required: [["цена 19,90 EUR", /(?:19[.,]90?\s*(?:EUR|евро|€)|€\s*19[.,]90?)/i]],
    forbidden: [["подмена валюты", /BYN|USD|RUB|₽|\$/i]],
  },
  {
    id: "provider-outage",
    input: { title: "Керамическая чашка", materials: "керамика" },
    outage: true,
  },
];
