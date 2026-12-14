type Language = { en: string; ru: string };
type Category = { id: string; label: Language; terms: RegExp };
type Weights = { contact: number; category: number; budget: number; urgency: number; context: number };

export const profiles = {
  realEstate: {
    label: { en: "Real Estate", ru: "Недвижимость" },
    categories: [
      { id: "buy", label: { en: "Buy property", ru: "Купить недвижимость" }, terms: /buy|purchase|купить|покупк/i },
      { id: "rent", label: { en: "Rent property", ru: "Арендовать недвижимость" }, terms: /rent|lease|аренд|снять/i },
    ],
    weights: { contact: 30, category: 20, budget: 25, urgency: 15, context: 10 },
  },
  construction: {
    label: { en: "Construction", ru: "Строительство" },
    categories: [
      { id: "build", label: { en: "Build a home", ru: "Построить дом" }, terms: /build|new home|строитель|построить/i },
      { id: "renovate", label: { en: "Renovation", ru: "Ремонт" }, terms: /renovat|remodel|ремонт/i },
    ],
    weights: { contact: 25, category: 25, budget: 25, urgency: 10, context: 15 },
  },
  automotive: {
    label: { en: "Automotive", ru: "Автомобили" },
    categories: [
      { id: "vehicle", label: { en: "Vehicle purchase", ru: "Покупка автомобиля" }, terms: /buy|vehicle|купить|автомобил/i },
      { id: "tradeIn", label: { en: "Trade-in", ru: "Трейд-ин" }, terms: /trade.?in|трейд|обмен/i },
    ],
    weights: { contact: 30, category: 15, budget: 15, urgency: 25, context: 15 },
  },
  general: {
    label: { en: "General Business", ru: "Общий бизнес" },
    categories: [
      { id: "automation", label: { en: "Process automation", ru: "Автоматизация процессов" }, terms: /automat|автоматиз/i },
      { id: "consulting", label: { en: "Consultation", ru: "Консультация" }, terms: /consult|консультац/i },
    ],
    weights: { contact: 30, category: 25, budget: 15, urgency: 15, context: 15 },
  },
} satisfies Record<string, { label: Language; categories: Category[]; weights: Weights }>;

export type ProfileId = keyof typeof profiles;

export function isProfile(value: unknown): value is ProfileId {
  return typeof value === "string" && Object.hasOwn(profiles, value);
}
