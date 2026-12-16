# Optiq AI Architecture

## System overview

Optiq AI is a Next.js App Router application. The browser collects workload inputs and displays analysis results. Server routes handle optional Gemini extraction, request throttling, report persistence, private lead data, and Gmail SMTP email. Cost calculations are deterministic TypeScript and report totals are recalculated on the server before saving.

## System diagram

```mermaid
flowchart TD
    V[Visitor] --> H[Landing page]
    H --> A[Workload analyzer]
    A -->|Manual entry| F[Editable workload rows]
    A -->|Optional plain English| I[POST /api/intake]
    I --> L[Input length and IP checks]
    L --> R[Atomic Neon spend reservation]
    R --> G[Gemini API]
    G --> Z[JSON parsing and Zod validation]
    Z --> F
    F --> C[Deterministic TypeScript cost engine]
    C --> O[Costs, levers and model alternatives]
    O --> P[POST /api/reports]
    P --> VLD[Validate input and recalculate]
    VLD --> DB[Atomic Neon report and private lead insert]
    DB --> URL[Unique public report URL]
    URL --> PAGE[Public report page]
    PAGE --> OG[Dynamic Open Graph and Twitter image]
    DB --> MAIL[Optional branded Gmail SMTP email]
```

## 1. Workload input

A workload line contains provider, model, monthly requests, average input and output tokens per request, task type, quality requirement, repeated prefix share, and batch eligible share. Visitors can add multiple lines. The browser persists the form in local storage so a reload does not discard unfinished work.

The catalog includes OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq, and Together AI. It stores token rates, optional cache rates, batch multipliers, context thresholds, source URLs, and per entry check dates.

## 2. Plain English intake

AI is optional and used only to extract form values. The browser sends a description to `POST /api/intake`. The server enforces the input limits and hashes the caller IP with HMAC. Before calling Gemini, it reserves the estimated maximum request cost in Neon.

Gemini returns JSON workload rows. The server normalizes common task labels, quality labels, numeric strings, percentage strings, and snake case aliases before validating the normalized response with Zod. Missing information becomes null. Unknown values do not become invented models, request counts, or token counts. The browser marks inferred fields for review and keeps unknown fields blank.

If the provider is unavailable, times out, returns malformed JSON, or fails validation, the API returns a clear error and the manual form remains available. The cost engine does not depend on AI.

## 3. Deterministic cost engine

The dated catalog is in `src/lib/pricing-catalog.ts`; formulas and optimization selection are in `src/lib/cost-engine.ts`. The calculation begins with input and output token cost using the model's dated catalog rate.

For each workload, the engine compares:
1. A full workload downgrade to the least expensive candidate whose qualitative task tier meets the visitor's selected requirement.
2. A routing scenario in which an assumed 20% of requests are simple enough for an economical model.

Only the lower cost eligible strategy is selected. The routing share is an assumption; the app does not classify live production requests.

After the model strategy is chosen, the engine separates batch eligible requests from regular requests:
- Prompt caching savings are estimated only for regular input traffic where a cached input price is published. The 10% cache write share is an explicit modeling assumption.
- Batch pricing is applied only to the batch traffic bucket.
- The assumed 20% committed capacity discount applies to regular traffic after caching.
- Batch traffic never receives the commitment discount as well. Downgrade and routing are never combined for the same workload.

This produces savings contributions for model downgrade, routing, caching, batch processing, and committed capacity. The analyzer chart and public report use the same calculated contributions.

Model tiers are qualitative placements, not numeric benchmark scores or a promise of equivalence. Sources and judgement are recorded in `MODEL_TIERS.md`; official pricing URLs and check dates are in `PRICING_SOURCES.md`.

## 4. Results and report persistence

The analyzer shows current and optimized monthly spend, monthly and annual savings, per workload recommendations, up to three lower cost alternatives, and savings by optimization lever.

When a visitor saves a report, `POST /api/reports` validates input with Zod and recalculates the report on the server. It does not accept client submitted cost totals. A Neon PostgreSQL function inserts the public report payload and private lead row in one transaction.

- `optiq_reports` stores public workload and cost information.
- `optiq_leads` stores email, optional company, role, spend band, and lead intent.
- The public report route selects only `public_payload`; it does not query the private lead table.
- Report URLs use UUID identifiers. Anyone with the unique URL can view the workload volumes, model names, and cost information.
- Dynamic metadata and the OG route generate report previews for Open Graph and Twitter/X.
- Gmail SMTP is optional. When configured with a Google App Password, the app sends a branded responsive HTML email and a plain text alternative to the visitor's entered recipient address. A saved price update request is not described as active monitoring; a capacity request is not described as a confirmed meeting.

The database connection is created in server only code. Database credentials are not sent to the browser. The application does not expose Neon tables through a browser database client. Access to private lead fields is restricted to trusted server code using the private connection string.

## 5. Database design

`neon/schema.sql` creates five application tables:

| Table | Purpose |
|---|---|
| `optiq_daily_llm_budget` | Shared daily actual and reserved Gemini spend |
| `optiq_llm_intake_requests` | Request IP hash, reservation, actual cost, and settlement state |
| `optiq_ip_rate_limits` | Persistent per route and per IP request windows |
| `optiq_reports` | Public report payloads and unique public UUID |
| `optiq_leads` | Private contact details and lead intent linked to a report |

Four PostgreSQL functions perform the sensitive operations:
- `optiq_reserve_ai_intake` serializes the daily budget row and reserves spend before a Gemini call.
- `optiq_settle_ai_intake` moves reserved cost into actual spend after a response. Missing usage metadata consumes the full reservation. An overage remains reserved for reconciliation.
- `optiq_check_ip_rate_limit` serializes a route/IP bucket and inserts a rate limit event.
- `optiq_create_report_and_lead` inserts public report and private lead data in one database transaction.

The production Neon connection and required spend guard permissions have been verified. The reservation and settlement functions were smoke tested. Production AI extraction was subsequently confirmed working.

## 6. AI cost and abuse controls

The Gemini API key is server side. Current controls are:
- Description maximum: 5,000 characters.
- Request body maximum: 12 KB.
- Gemini maximum output: 1,024 tokens.
- Provider request timeout: 60 seconds.
- Persistent AI intake limit: 10 requests per IP per 60 seconds.
- Shared Gemini spend cap: $5 per day.
- Lead capture limit: 5 submissions per IP per hour.
- An estimated upper bound is reserved before a Gemini call using request byte length, output token maximum, catalog rates, and a 2x safety factor.
- A PostgreSQL row lock prevents concurrent requests reserving the same remaining daily budget.
- Usage settlement includes prompt, candidate output, and thinking tokens. If usage metadata is missing, the full reservation is charged.

These controls cover calls made through this application's Gemini route and key, not unrelated use of the same API key.

## 7. Health and operational visibility

`GET /api/health` checks the database connection and minimum configuration for AI intake, report storage, and Gmail SMTP email. It returns service readiness only and does not disclose internal hostnames, database names, usernames, credentials, or raw SQL errors.

## 8. Why this stack

- **Next.js App Router:** public pages, server routes, report pages, and dynamic images share one TypeScript application.
- **React:** provides editable multi row workload state and interactive results.
- **TypeScript:** keeps formulas, pricing structures, and savings breakdowns typed.
- **Zod:** validates untrusted AI output and report requests at server boundaries.
- **Neon PostgreSQL:** stores report payloads, private lead data, persistent rate limits, and atomic AI budget reservations.
- **Gemini:** handles only plain English extraction; cost arithmetic remains deterministic.
- **Gmail SMTP:** sends optional transactional email through the sender's Google account using a server side App Password.
- **Vitest and GitHub Actions:** protect calculation rules and run lint, type checking, tests, and the production build on pushes to `main`.

## 9. Scale considerations: 10,000 reports per day

The current application is an MVP and has not been load tested at 10,000 reports per day. Before that volume:
- Move outbound email to a background queue with retries and idempotency.
- Add retention and cleanup jobs for expired reports, old rate limit events, and settled intake records.
- Measure Neon compute, connection pool, and query latency under realistic concurrent report creation and reads.
- Add indexes based on observed query plans and cache the read only pricing catalog.
- Add dashboards for reserved versus actual Gemini spend, settlement failures, provider latency, report errors, and email delivery.
- Add integration tests for report creation, public reads, email handoff, and expiry.
- Load test the public report path and report creation route before selecting compute size or adding read replicas.

These are proposed scale up tasks, not claims about tested capacity.
