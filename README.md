# Optiq AI

Optiq AI is a free LLM cost optimizer for engineers and founders. It estimates real workload costs, compares lower cost model options, and explains the effect of caching, batch processing, routing, and committed capacity. Visitors can use manual entry without an account or optionally turn plain English into editable workload rows with Gemini.

**Production:** https://optiq-ai-platform.vercel.app/  
**Workload analyzer:** https://optiq-ai-platform.vercel.app/analyze

## Product screenshots

The following screenshots were captured from the deployed Optiq AI application. The report confirmation screenshot has the email address hidden.

### 1. Landing page

![Optiq AI landing page](evidence/01-landing-page.jpg)

### 2. Workload input

![Optiq AI workload input form](evidence/02-workload-input.jpg)

### 3. Cost analysis

![Optiq AI cost analysis results](evidence/03-cost-analysis.jpg)

### 4. Saved report

![Optiq AI saved report confirmation](evidence/04-report-saved.jpg)

## Product demo

Demo video: [Watch the Optiq AI product demo](https://docs.google.com/videos/d/172ol8PqrUQNWoabf0s4cOtRcqdiY227kwG27-7WqapM/play?usp=sharing).

## Mobile Lighthouse report

The [Google PageSpeed Insights mobile report](https://pagespeed.web.dev/analysis/https-optiq-ai-platform-vercel-app/07oolwazayjsg2mt0igobz?utm_source=chatgpt.com&form_factor=mobile) shared on 14 December 2026 reports Performance 100, Accessibility 100, Best Practices 100, and SEO 100. Lab metrics: FCP 0.9 s, LCP 0.9 s, TBT 10 ms, CLS 0, and Speed Index 1.1 s. See [the recorded audit details](evidence/05-lighthouse-mobile.md).

## Product flow

1. Add one or more workload lines from supported providers.
2. Enter monthly request volume, average input and output tokens, task type, and quality preference. Repeated input and requests that can wait are optional settings under **More savings details**.
3. Optionally describe the workload in plain English. Gemini returns structured fields for review; inferred values are marked and unknown values stay blank.
4. Calculate current and optimized monthly cost, annual savings, model alternatives, and savings by lever.
5. Save a report after seeing the results. Email is requested only at this point.
6. Share a unique public report URL with dynamic Open Graph and Twitter/X link previews.

No account is required. Manual entry and the deterministic cost calculator do not require Gemini.

## Technology

- Next.js App Router, React, and TypeScript
- Tailwind CSS
- Zod for input and model output validation
- Neon PostgreSQL with the Neon serverless driver
- Google Gemini API for optional workload extraction only
- Resend for optional transactional email
- ESLint 10, Vitest 5.1.2, and GitHub Actions; CI runs the npm dependency audit before lint, type checking, tests, and the production build.

## Quick start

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

| Variable | Required for | Purpose |
|---|---|---|
| `DATABASE_URL` | AI intake and saved reports | Pooled Neon PostgreSQL connection string |
| `RATE_LIMIT_HASH_SECRET` | AI intake and saved reports | Random secret with at least 32 characters for HMAC IP hashing |
| `GEMINI_API_KEY` | AI intake | Server side Gemini API access |
| `RESEND_API_KEY` | Email delivery only | Resend API key |
| `EMAIL_FROM` | Email delivery only | Verified sender identity |
| `APP_BASE_URL` | Production report links and metadata | Canonical HTTPS application origin |

#### Resend production sender setup

Resend's `onboarding@resend.dev` testing sender is restricted to the Resend account owner's own email address. It cannot deliver report emails to arbitrary users. For production delivery:

1. Open [Resend Domains](https://resend.com/domains) and add a domain or sending subdomain that you own and control.
2. Copy the exact DNS records Resend displays and add them at your DNS host. Do not guess record values or replace an existing SPF record without checking your current mail setup.
3. Wait until Resend marks the domain's **sending** capability as verified.
4. In Vercel Production environment variables, set `EMAIL_FROM` to a sender on that verified domain, for example `Optiq AI <reports@mail.yourdomain.com>`. The domain after `@` must match the verified sending domain. Redeploy after changing the variable.

A working `RESEND_API_KEY` and a non-empty `EMAIL_FROM` are not proof that the sender domain is verified. The application reports the provider's reason when Resend rejects a message.

Use the Neon production branch and the `neondb` database. Apply `neon/schema.sql` once to the Optiq AI Neon database. Do not reuse another application's database credentials. Keep `.env.local` private and never prefix server secrets with `NEXT_PUBLIC_`.

The manual form and cost calculator work without the database or Gemini. AI intake fails closed when the Neon spend guard cannot be checked, and the manual form remains available.

### Deploy

The `main` branch deploys through Vercel. Set the production environment variables, apply the Neon schema, and push to `main`.

Production: https://optiq-ai-platform.vercel.app/

The public readiness endpoint is `/api/health`. It returns service readiness booleans only and does not expose database hostnames, database names, usernames, credentials, or raw SQL errors.

## Quality checks

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

GitHub Actions runs all five checks on pushes to `main` and pull requests targeting `main`. The current automated suite has **85 tests across 13 test files**; see [TESTS.md](TESTS.md).

## Cost model and guardrails

The dated provider catalog is in `src/lib/pricing-catalog.ts`. Official price URLs, model identifiers, and checked dates are recorded in [PRICING_SOURCES.md](PRICING_SOURCES.md). Qualitative task tiers and the judgement behind each placement are documented in [MODEL_TIERS.md](MODEL_TIERS.md).

The cost engine compares a full model downgrade with a scenario that routes an assumed 20% of easy requests to an economical model. It chooses one strategy rather than stacking both. It then calculates cache savings for regular traffic where cache pricing is available, applies batch pricing only to the separate batch eligible traffic bucket, and applies the assignment's assumed 20% committed capacity discount only to regular traffic after caching. Batch traffic does not receive the commitment discount as well. Cache write frequency is an explicit 10% assumption, not a measured reuse rate.

The Gemini route has a 5,000 character input limit, a 12 KB request body limit, a 1,024 output token limit, a 60 second timeout, a persistent per IP rate limit of 10 requests per minute, and a shared $5 daily budget. Neon reserves the estimated upper bound before the Gemini request and settles actual usage afterward. Missing usage metadata consumes the full reservation. These controls apply to calls through this application's Gemini route, not other uses of the same API key.

## Decisions

1. **AI stops at extraction.** Gemini creates editable workload rows. Prices, costs, discounts, model selection, and savings remain deterministic TypeScript.
2. **Unknown data stays unknown.** Missing request counts, token counts, model names, or quality requirements are not silently fabricated.
3. **No fake benchmark scores.** Model tiers are qualitative, based on provider documentation and explicit judgement. Visitors are asked to validate alternatives on their own evaluation set.
4. **Optimization buckets are separated.** Downgrade and routing are alternatives. Batch eligible traffic is separate from regular traffic, so batch and commitment discounts are not double counted.
5. **Public and private report data are separated.** The server recalculates all report totals. Public report payloads do not contain email, company, role, or spend band.

## Submission evidence and limitations

The screenshots above are captures of the deployed application. The production smoke test was completed on 14 December 2026: a workload was analyzed, the report was saved and opened from its public URL, a price drop request was stored, and the confirmation email was received in the inbox. The author also reports reviewing the ten manual accessibility items shown by PageSpeed Insights and checking the related flows. These checks are recorded in [TESTS.md](TESTS.md); they are manual checks, not automated regression tests.

The remaining assignment gaps are:

- **Customer conversations:** Three real interview notes are recorded in [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md). The assignment asks for developers, founders, or engineering leads who pay for LLM APIs. R.S. is a founder and said the API spend comes out of pocket. A.G. is a full stack developer, but confirm that he pays or manages the API bill for the client projects. Y.P. works in IT at TaskUs; confirm the exact designation before deciding whether the role fits the brief's developer or engineering lead criteria.
- **Git history:** The inspected history contains commits on three India calendar dates (13, 14, and 16 December 2026), below the assignment's five distinct day requirement. Commit dates will not be backdated or rewritten to imitate activity.
- **Optional bonus not built:** Price update requests are stored as lead intent, but recurring price checks and automatic change alerts are not implemented. The brief lists automatic price change alerts as a bonus, not one of the six required MVP features.

As of 2026-12-16, GitHub Actions passes on the latest `main` commit (`1b3c606`), including dependency audit, lint, TypeScript, 85 tests across 13 files, and the production build. Vercel's latest status checks for that commit report `upgradeToPro=build-rate-limit`; the latest code is therefore not confirmed as deployed. The last recorded production smoke test was completed on 14 December 2026, before the final documentation and email troubleshooting commits. The author reports that the deployed application and manual accessibility checks were tested on that date. This audit environment could not independently fetch the live hostname. The repository's five day Git history requirement remains unmet, and the sixth build day has not been completed as of the submission date. Commit dates and work records have not been fabricated.

## Assignment files

Engineering: [ARCHITECTURE.md](ARCHITECTURE.md), [BUILD_LOG.md](BUILD_LOG.md), [RETRO.md](RETRO.md), [TESTS.md](TESTS.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PROMPTS.md](PROMPTS.md).

Product and business: [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md), [LANDING_COPY.md](LANDING_COPY.md), [METRICS.md](METRICS.md).
