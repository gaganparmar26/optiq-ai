# Optiq AI

Optiq AI estimates the monthly cost of real LLM workloads and shows where model choice, prompt caching, batch processing, routing, or committed capacity may change the bill. It keeps the arithmetic in TypeScript, shows the assumptions behind each estimate, and lets a team save a shareable report.

## Current status

The main analysis flow, Gemini intake, deterministic calculator, task based model alternatives, contribution breakdown, server side report calculation, Supabase storage routes, and dynamic report metadata are in the repository. The report and intake routes require a dedicated Supabase project and server secrets before they can be used. A production deployment, screenshots, demo recording, Lighthouse audit, live price alert job, and the three required customer conversations have not been completed.

## Run locally

Requirements: Node.js 22 or newer and npm.

    git clone https://github.com/gaganparmar26/optiq-ai.git
    cd optiq-ai
    npm ci

### Configure Supabase

Create a **new Supabase project for Optiq AI**. Do not point this app at a database used by another product. Open the SQL Editor for the new project and run the contents of `supabase/schema.sql`. The script creates the private report and lead tables, IP rate limit table, daily LLM budget table, and their server only RPC functions. RLS is enabled and public client access is revoked.

### Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

    GEMINI_API_KEY=your_gemini_api_key
    SUPABASE_URL=https://your-project.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
    RATE_LIMIT_HASH_SECRET=use_a_random_secret_at_least_32_characters
    RESEND_API_KEY=
    EMAIL_FROM=
    APP_BASE_URL=http://localhost:3000

Keep `.env.local` private. Never use a `NEXT_PUBLIC_` prefix for the service role key. The Supabase service role is used only by server routes. Generate a new random value for `RATE_LIMIT_HASH_SECRET`; do not reuse a password or an API key.

The manual workload form and calculator work without external credentials. AI intake is disabled unless Gemini and the Supabase spend guard are configured. Report saving is disabled unless Supabase is configured. Resend is optional: without it, the report is still saved and the public URL is shown for the visitor to copy. In production, set `APP_BASE_URL` to the deployed HTTPS origin.

### Start the application

    npm run dev

Open http://localhost:3000.

### Quality checks

    npm run lint
    npx tsc --noEmit
    npm run test
    npm run build

## What is in the MVP

- Multiple workload rows for OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq, and Together AI, with monthly request volume, average input/output tokens, task, quality requirement, repeated prefix share, and batch eligible share.
- Browser persistence for workload inputs.
- Plain English workload extraction through a server side Gemini route. Extracted values are reviewed in the form, inferred values are marked, and unknown values stay blank.
- A TypeScript cost engine that compares a full model downgrade with an assumed 20% easy request routing scenario. It chooses one strategy rather than stacking both.
- Prompt caching, batch rates, and the assignment's assumed 20% committed capacity discount. Traffic buckets are separated to avoid counting the same discount twice.
- Monthly and annual totals, per workload alternatives with quality tier, reason and trade off, and a savings contribution chart.
- A Supabase backed report and lead route. Public reports contain workload and cost details, not the visitor's email, company, or role.
- Dynamic Open Graph and Twitter metadata for report URLs.

## Important assumptions

Model tiers are qualitative placements based on provider documentation and engineering judgement, not measured scores from one cross provider benchmark. They are shown as candidates, not a guarantee that a cheaper model will behave the same on production traffic. Test model changes on your own evaluation set.

The routing scenario assumes 20% of requests are simple enough for a lower cost model. Optiq AI does not inspect or classify each live request. The 20% committed capacity discount is an assignment assumption, not an actual Meterline offer. Cache write frequency is an explicit scenario assumption. Prices are a dated snapshot; check `PRICING_SOURCES.md` before relying on them for a real contract or invoice.

The price alert form stores the visitor's request and contact details privately. A recurring price monitoring job is not included yet, so no automatic alert delivery is promised.

## Screenshots and demo

The submission still needs three real screenshots and a short demo recording. Capture the running product after the dedicated Supabase project is configured:

- `docs/screenshots/landing.png`
- `docs/screenshots/workload-analysis.png`
- `docs/screenshots/shareable-report.png`

**Demo video:** Not recorded yet.

## Deployment

**Production URL:** Not deployed yet.

Before launch, configure the dedicated Supabase project and Resend sender, set production environment variables, deploy the app, and record mobile Lighthouse results. No deployment URL or Lighthouse score is claimed in this repository.

## Five implementation decisions

1. **AI stops at intake.** Gemini turns prose into editable workload data. Prices, costs, discounts, and recommendations stay in deterministic code.
2. **Missing values stay missing.** The form does not silently invent request volume, quality requirement, or cache share when the prompt leaves them out.
3. **No numeric benchmark is invented.** Task tiers use provider documentation and judgement. The interface shows their basis and trade off rather than presenting an unsupported score.
4. **Discounts use separate traffic buckets.** Batch traffic does not also receive the regular traffic commitment discount or prompt cache estimate.
5. **Fail closed around AI spend and private data.** Gemini calls require an atomic Supabase reservation before a request is sent. Reports are recalculated on the server and personal lead fields are stored separately from public report payloads.

## Assignment notes

The repository includes `ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, and `METRICS.md`.

The customer conversation file is a template, not completed evidence. Fill it only after speaking to three real LLM API buyers. Build log hours and self ratings must also be completed by the author from their own records.
