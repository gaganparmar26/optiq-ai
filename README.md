# Optiq AI

Optiq AI is a free LLM workload cost analysis tool for engineers and technical founders who need to understand where their model API spend is going. It turns manual or plain English workload inputs into a transparent cost comparison, then shows potential savings from model selection, caching, batch processing, routing, and committed capacity.

**Live application:** https://optiq-ai-platform.vercel.app/

## Product status

The deployed application includes the multi workload analyzer, browser persistence, Gemini based plain English intake, deterministic TypeScript cost engine, task based model alternatives, savings contribution breakdown, Neon backed report storage, public report pages, and dynamic social metadata.

The production deployment and Neon health checks have been confirmed. Report creation is protected by a persistent limit of five submissions per IP per hour. When the limit is reached, the API returns HTTP 429 and asks the visitor to wait an hour. The report email path is separate from report persistence: a report can be saved and its public URL returned even when Resend rejects delivery. The current Resend testing sender only permits delivery to the account owner's address; sending to other recipients requires a verified domain and a matching sender address.

The following submission evidence is still outstanding and must not be represented as complete: three genuine customer conversations, three production screenshots, a demo recording, mobile Lighthouse measurements, and a full end to end report and inbox acceptance test.

## Live links

- **Application:** https://optiq-ai-platform.vercel.app/
- **Analyzer:** https://optiq-ai-platform.vercel.app/analyze
- **Repository:** https://github.com/gaganparmar26/optiq-ai

## What the MVP does

1. Collects multiple workload lines with provider, model, monthly requests, average input and output tokens, task type, quality requirement, repeated prefix share, and batch eligible share.
2. Persists analyzer form state in the browser so a reload does not discard the visitor's work.
3. Uses Gemini only when a visitor chooses plain English intake. Extracted fields are validated, marked when inferred, and returned for review before calculation.
4. Calculates costs and recommendations in deterministic TypeScript. AI output never supplies prices, savings, or model rankings.
5. Compares supported model downgrade or an assumed routing scenario, then evaluates eligible caching, batch, and committed capacity traffic without stacking incompatible discounts.
6. Saves a server recalculated report and private lead record in Neon. The public report contains workload and cost data, not email or company details.
7. Gives each saved report a unique public URL with dynamically generated Open Graph and Twitter metadata.

## Technology

- Next.js App Router and React
- TypeScript
- Tailwind CSS
- Zod request and AI response validation
- Neon PostgreSQL with server side SQL functions
- Google Gemini for structured workload extraction only
- Resend for optional report email
- Vitest, ESLint, TypeScript checks, and GitHub Actions

## Run locally

Requirements: Node.js 22 or newer and npm.

```bash
git clone https://github.com/gaganparmar26/optiq-ai.git
cd optiq-ai
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

Configure these in `.env.local` for local development and in the deployment platform for production:

| Variable | Required for | Description |
|---|---|---|
| `DATABASE_URL` | AI intake and saved reports | Pooled Neon PostgreSQL connection string |
| `RATE_LIMIT_HASH_SECRET` | Protected server routes | Random secret of at least 32 characters for hashing client IP identifiers |
| `GEMINI_API_KEY` | Plain English intake | Server side Gemini API key |
| `RESEND_API_KEY` | Email delivery | Resend API key; optional if email is disabled |
| `EMAIL_FROM` | Email delivery | Sender address permitted by the Resend account and verified domain |
| `APP_BASE_URL` | Production report links | Deployed HTTPS origin, for example the production application URL |

Never commit `.env.local`, database credentials, provider keys, or any secret. Do not use a `NEXT_PUBLIC_` prefix for server secrets.

### Database setup

1. Create a dedicated Neon PostgreSQL database for Optiq AI.
2. Copy its pooled connection string into `DATABASE_URL`.
3. Apply `neon/schema.sql` once in the Neon SQL Editor.
4. Set `RATE_LIMIT_HASH_SECRET` to a newly generated random value.
5. Confirm the health endpoint and perform a controlled report creation test.

The application uses Neon, not Supabase. Do not apply this schema to a database owned by another project.

### Email setup

Resend is optional for saving reports. Without successful email delivery, the application still returns the saved public report URL. Resend's test sender is restricted to the account owner's email address. To email other recipients, verify a domain in Resend, configure the DNS records supplied by Resend, and set `EMAIL_FROM` to an address on that verified domain. Never place the Resend API key in client code.

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

GitHub Actions runs these checks on pushes and pull requests targeting `main`.

## Cost and trust model

- Gemini is used for extraction, not arithmetic.
- AI output is validated with Zod and remains editable by the visitor.
- Unknown input values stay unknown; the app does not silently invent token counts or quality requirements.
- The intake route limits descriptions to 5,000 characters and request bodies to 12 KB.
- Intake is limited to 10 requests per IP per minute and protected by a shared $5 daily Gemini spend cap.
- The report endpoint allows five submissions per IP per hour. A 429 response is an intentional abuse protection response, not a database outage.
- Report costs are recalculated on the server before persistence.
- Public report payloads exclude email and company details. Anyone with the unique report URL can view the workload and cost summary, so visitors should not submit confidential prompts or personal data.

## Important calculation assumptions

Model tiers are qualitative placements based on provider documentation and engineering judgement, not a guarantee of equivalent output quality. Test candidate models against your own evaluation set before changing production traffic.

The routing scenario assumes that 20% of requests are simple enough for a lower cost model. Optiq AI does not classify live requests. The 20% committed capacity reduction is an assignment assumption, not an actual Meterline offer. Cache write frequency is also an explicit scenario assumption. Prices are a dated snapshot; review `PRICING_SOURCES.md` before using an estimate for a real purchase or contract.

## Screenshots and demo

The repository still needs three genuine screenshots captured from the deployed application:

- `docs/screenshots/landing.png`
- `docs/screenshots/workload-analysis.png`
- `docs/screenshots/shareable-report.png`

**Demo video:** Not recorded yet.

Do not substitute mockups or localhost captures for the required deployed product screenshots.

## Five implementation decisions

1. **AI stops at intake.** Gemini converts prose into editable structured fields. Pricing, cost calculation, and recommendations remain deterministic and testable.
2. **Unknown values remain unknown.** Missing request counts, token counts, or quality preferences are not silently replaced with defaults.
3. **Recommendations show uncertainty.** Task tiers are qualitative and sourced; they are not presented as benchmark scores or guaranteed equivalence.
4. **Discounts use separate traffic buckets.** Batch eligible traffic does not also receive the regular traffic commitment discount. Model downgrade and routing are mutually exclusive for the same workload.
5. **Trust and cost controls are server side.** The server validates and recalculates reports, stores private lead data separately, and reserves Gemini budget atomically before making a provider request.

## Assignment deliverables

The repository contains the requested engineering and entrepreneurial Markdown files:

- `ARCHITECTURE.md`
- `BUILD_LOG.md`
- `RETRO.md`
- `TESTS.md`
- `PRICING_SOURCES.md`
- `MODEL_TIERS.md`
- `PROMPTS.md`
- `GTM.md`
- `UNIT_ECONOMICS.md`
- `CUSTOMER_CONVERSATIONS.md`
- `LANDING_COPY.md`
- `METRICS.md`

Customer interviews, build log hours, self ratings, screenshots, demo video, and Lighthouse results require the author's real evidence. They are intentionally not fabricated in this repository.
