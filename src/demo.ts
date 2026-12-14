import type { ProfileId } from "./profiles.ts";

export const samples = {
  realEstate: {
    complete: {
      en: "I want to buy an apartment near public transport urgently. Two bedrooms are preferred.",
      ru: "Хочу срочно купить квартиру рядом с транспортом. Предпочтительно две спальни.",
    },
    incomplete: {
      en: "Can you help with property?",
      ru: "Можете помочь с недвижимостью?",
    },
  },
  construction: {
    complete: {
      en: "We plan to build a home next month. The plot is ready and has access to utilities.",
      ru: "Планируем построить дом в следующем месяце. Участок готов, коммуникации доступны.",
    },
    incomplete: {
      en: "What options do you have?",
      ru: "Какие варианты у вас есть?",
    },
  },
  automotive: {
    complete: {
      en: "I need a trade-in valuation urgently. A compact car with automatic transmission is preferred.",
      ru: "Срочно нужна оценка по трейд-ин. Предпочтителен компактный вариант с автоматической коробкой.",
    },
    incomplete: {
      en: "I'd like some information.",
      ru: "Хотелось бы узнать подробности.",
    },
  },
  general: {
    complete: {
      en: "We plan to automate incoming requests for three regional offices next month.",
      ru: "В следующем месяце планируем автоматизировать обработку заявок для трёх офисов.",
    },
    incomplete: {
      en: "Please tell me more about your services.",
      ru: "Расскажите подробнее о ваших услугах.",
    },
  },
} as const;

export function sample(profile: ProfileId, kind: "complete" | "incomplete", language: "en" | "ru") {
  return {
    message: samples[profile][kind][language],
    ...(kind === "complete" ? { email: "demo@example.invalid", budget: "medium" } : {}),
  };
}
