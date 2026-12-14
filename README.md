# SYNTRIQ Lead Qualification Core

A small, provider-agnostic TypeScript engine for validating and qualifying inbound business inquiries.

It demonstrates a practical lead-processing pipeline:

1. Validate and normalize untrusted inquiry data.
2. Classify the inquiry using deterministic rules or an explicitly configured AI provider.
3. Calculate a transparent priority score.
4. Route incomplete, suspicious, or failed-provider cases to manual review.

## Features

- Input validation and normalization
- Configurable business profiles and scoring weights
- Deterministic rules provider and mock provider
- OpenAI-compatible HTTP provider adapter (credentials supplied at runtime)
- Strict validation of provider output
- Fallback to deterministic rules when a provider fails
- Prompt-injection-aware manual-review path
- No database, credentials, or external service required for the core engine

## Quick start

Requirements: Node.js 24+ and npm.

```bash
npm install
npm run typecheck
npm test
```

## Usage

```ts
import { qualify } from "./src/engine.ts";

const result = await qualify(
  {
    message: "We plan to automate incoming requests for three regional offices next month.",
    email: "demo@example.invalid",
    budget: "medium",
  },
  "general",
);

console.log(result.priority, result.score, result.route);
```

Available profiles: `realEstate`, `construction`, `automotive`, and `general`.

The default provider uses deterministic rules. To use an AI provider, construct the adapter explicitly and pass it to `qualify`. Supply endpoint, model, and API key through your own runtime configuration; never hard-code credentials or commit environment files.

## Design and safety notes

- Inquiry text is treated as untrusted data.
- Provider output is schema-checked before use.
- Provider errors fall back to deterministic classification and require review.
- This package does not send notifications, persist personal data, or make decisions on behalf of a business.
- The scoring model is an example baseline. Tune and validate weights against representative, consented data before production use.

## Scope

This repository contains the reusable qualification core only. It does not include the SYNTRIQ commercial website, customer data, deployment configuration, private workflows, or production credentials.

## License

MIT. See [LICENSE](./LICENSE).
