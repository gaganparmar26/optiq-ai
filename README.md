# Optiq AI

Optiq AI is a workload cost estimator for developers and small engineering teams using hosted LLM APIs. It turns a manually entered or plain English workload description into an editable workload form and estimates monthly token spend from a dated pricing catalog.

> **Project status:** active MVP development. AI intake, schema validation, browser persistence, deterministic model downgrade or assumed 20% easy request routing, task specific documentation based quality tiers, prompt caching, batch pricing, the assumed 20% committed capacity discount, model alternatives, annual savings, and a lever contribution chart are implemented. Supabase lead/report storage, transactional email, a hard $5 daily LLM spend cap, public report URLs, dynamic Open Graph images, deployment, screenshots, demo recording, Lighthouse verification, and real customer interviews remain pending.

## Product preview

Screenshots and a demo recording are pending. Add at least three real screenshots before submission:

| Screenshot | File to add |
|---|---|
| Landing page | docs/screenshots/landing.png |
| Workload intake | docs/screenshots/workload-intake.png |
| Cost analysis results | docs/screenshots/results.png |

**Demo video:** Pending recording.

## Run locally

### Requirements

- Node.js 22 or newer
- npm
- A Google Gemini API key for the optional AI intake feature

### Install

    git clone https://github.com/gaganparmar26/optiq-ai.git
    cd optiq-ai
    npm ci

### Environment variables

Create .env.local in the project root:

    GEMINI_API_KEY=your_gemini_api_key

Keep this file private. It is ignored by Git. Never commit API keys or place them in browser code.

AI intake uses the key on the server through src/app/api/intake/route.ts. The manual workload form and deterministic calculator can be used without the AI key.

### Start the development server

    npm run dev

Open http://localhost:3000.

### Quality checks

    npm run lint
    npx tsc --noEmit
    npm run test
    npm run build

## Current functionality

- Workload entry for OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq, and Together AI catalog entries.
- Multiple workload rows and browser local storage persistence.
- Plain English workload extraction through a server side Gemini endpoint.
- Zod schema validation and manual entry fallback when AI intake fails.
- Current input and output token cost calculation from a dated provider pricing catalog.
- Deterministic model downgrade or a mutually exclusive 20% routing scenario for simple requests.
- Prompt caching, batch pricing, and the assumed 20% committed capacity discount, applied to separate traffic buckets.
- Per workload results, annual savings, top three lower cost alternatives when task tier evidence exists, and a savings contribution chart.
- 42 automated tests across cost calculations, pricing, model recommendations, workload schema, and AI response validation.

## Known limitations

These are intentionally listed so estimates are not mistaken for verified production recommendations:

- Quality tiers are qualitative placements based on provider documentation and explicit judgement. They are not independent benchmark scores; users should validate candidate models on their own evaluation set.
- Routing assumes that 20% of requests are simple enough for a lower cost model. The form does not measure request difficulty, so this is a scenario estimate rather than an observed split.
- Cache behavior differs by provider. The calculator disables caching savings when required storage charges are not modelled, but does not yet model every provider's cache retention or storage fee.
- The 20% committed capacity discount is an assignment assumption, not a live Meterline offer.
- The AI endpoint has a process memory rate limit, but a persistent rate limit and a hard $5 daily provider spend cap still need to be implemented before public deployment.
- Lead capture, transactional email, persistent report storage, public share URLs, and dynamic Open Graph images are pending.
- No public production deployment or Lighthouse scores are claimed yet.

## Architecture

The Next.js App Router provides the landing page, workload interface, and server side AI intake route. TypeScript types and Zod schemas define workload boundaries. Cost calculation remains deterministic code in src/lib/cost-engine.ts; pricing data is stored in src/lib/pricing-catalog.ts; benchmark backed recommendations are isolated in src/lib/recommendation-engine.ts.

See ARCHITECTURE.md for the current flow and known scale considerations.

## Decisions and trade-offs

1. **Next.js and TypeScript:** One application contains the landing page, analysis UI, and server route, while TypeScript keeps workload and pricing structures explicit.
2. **AI only for intake:** The LLM extracts fields from prose. Pricing, cost calculations, and any future routing decisions remain deterministic and testable.
3. **Manual fallback:** Users can enter workloads without configuring an AI key, so a provider outage does not block the calculator.
4. **Dated pricing snapshots:** Each pricing record has a source and check date. This is easier to audit than silently treating prices as live, but it requires regular maintenance.
5. **Conservative recommendations:** No benchmark profile means no quality equivalence claim. The app should show that evidence is unavailable rather than inventing a score.

## Deployment

**Production URL:** Not deployed yet.

Deployment target and environment variables will be recorded here after the application has been deployed and verified.

## Assignment documentation

- ARCHITECTURE.md
- BUILD_LOG.md
- RETRO.md
- TESTS.md
- PRICING_SOURCES.md
- MODEL_TIERS.md
- PROMPTS.md
- GTM.md
- UNIT_ECONOMICS.md
- CUSTOMER_CONVERSATIONS.md
- LANDING_COPY.md
- METRICS.md
