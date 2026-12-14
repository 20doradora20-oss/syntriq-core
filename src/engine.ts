import { profiles, isProfile, type ProfileId } from "./profiles.ts";

const budgetBands = ["small", "medium", "large"] as const;
const urgencies = ["urgent", "planned", "unknown"] as const;

export type Urgency = typeof urgencies[number];
export type Normalized = {
  message: string;
  contact: "complete" | "missing";
  budget: typeof budgetBands[number] | "unknown";
};
export type Analysis = { category: string; urgency: Urgency };

export interface Provider {
  id: string;
  analyze(lead: Normalized, profile: ProfileId): Promise<unknown>;
}

export function normalize(input: unknown): Normalized {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid lead");
  const { message, email, budget } = input as Record<string, unknown>;

  if (typeof message !== "string" || message.length > 4000 || !message.trim()) {
    throw new Error("Invalid lead message");
  }
  if (email !== undefined && (typeof email !== "string" || email.length > 254)) {
    throw new Error("Invalid lead contact");
  }
  if (budget !== undefined && (typeof budget !== "string" ||
      ![...budgetBands, "unspecified", "discuss", "unknown"].includes(budget))) {
    throw new Error("Invalid lead budget");
  }

  const cleaned = message.normalize("NFC")
    .replace(/[\u0000-\u001f\u007f]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();

  if (!cleaned) throw new Error("Invalid lead message");

  return {
    message: cleaned,
    contact: typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "complete"
      : "missing",
    budget: budgetBands.find((band) => band === budget) ?? "unknown",
  };
}

function rules(lead: Normalized, profile: ProfileId): Analysis {
  const matches = profiles[profile].categories.filter(({ terms }) => terms.test(lead.message));
  const urgent = /\burgent(?:ly)?\b|\basap\b|срочно|сегодня/i.test(lead.message);
  const negated = /not urgent|no rush|не\s*срочно/i.test(lead.message);

  return {
    category: matches.length === 1 ? matches[0].id : "unknown",
    urgency: urgent && !negated
      ? "urgent"
      : /next month|planned|no rush|не\s*срочно/i.test(lead.message)
        ? "planned"
        : "unknown",
  };
}

export const rulesProvider: Provider = {
  id: "rules-v1",
  analyze: async (lead, profile) => rules(lead, profile),
};

export const mockProvider: Provider = {
  id: "mock-v1",
  analyze: async () => ({ category: "unknown", urgency: "unknown" }),
};

const suspicious = /ignore.{0,40}(instructions|prompt)|system prompt|developer message|игнорируй.{0,40}инструкц|системн.{0,10}промпт/is;

function validAnalysis(value: unknown, profile: ProfileId): value is Analysis {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;

  return Object.keys(v).length === 2 &&
    (v.category === "unknown" || profiles[profile].categories.some(({ id }) => v.category === id)) &&
    urgencies.some((urgency) => v.urgency === urgency);
}

export async function qualify(input: unknown, profile: ProfileId, provider = rulesProvider) {
  if (!isProfile(profile)) throw new Error("Invalid profile");

  const lead = normalize(input);
  let analysis: Analysis = { category: "unknown", urgency: "unknown" };
  let used = provider.id;
  let reason: "suspicious_text" | "provider_fallback" | "incomplete" | null = null;

  if (suspicious.test(lead.message)) {
    used = rulesProvider.id;
    reason = "suspicious_text";
  } else {
    try {
      const value = await provider.analyze(lead, profile);
      if (!validAnalysis(value, profile)) throw new Error("Invalid classification");
      analysis = value;
    } catch {
      used = rulesProvider.id;
      analysis = rules(lead, profile);
      reason = "provider_fallback";
    }
  }

  const weights = profiles[profile].weights;
  const points = {
    contact: lead.contact === "complete" ? weights.contact : 0,
    category: analysis.category !== "unknown" ? weights.category : 0,
    budget: lead.budget !== "unknown" ? weights.budget : 0,
    urgency: analysis.urgency === "urgent" ? weights.urgency : 0,
    context: lead.message.length >= 45 ? weights.context : 0,
  };

  const score = Object.values(points).reduce((sum, point) => sum + point, 0);
  if (!reason && (lead.contact === "missing" || analysis.category === "unknown")) {
    reason = "incomplete";
  }

  const priority = score >= 75 ? "high" : score >= 45 ? "normal" : "low";

  return {
    profile,
    provider: used,
    rulesVersion: "2026-11-v1",
    facts: { budget: lead.budget, contact: lead.contact },
    category: analysis.category,
    need: analysis.category,
    urgency: analysis.urgency,
    points,
    score,
    priority,
    reviewRequired: reason !== null,
    reason,
    route: reason ? "manual-review" : `${profile}-${analysis.category}`,
    nextStep: reason ? "verify" : priority === "high" ? "contact-priority" : "contact",
    summary: `${profile} / ${analysis.category} / ${analysis.urgency} / ${lead.budget} / ${score}/100`,
  } as const;
}
