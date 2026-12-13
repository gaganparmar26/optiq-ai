# Optiq AI Architecture

## System overview

Optiq AI is a Next.js App Router application deployed on Vercel. The browser owns the interactive workload form and result presentation. Server routes own Gemini requests, request protection, report validation, cost recalculation, Neon persistence, and optional Resend delivery.

The design keeps the expensive and security sensitive operations on the server. The cost engine is deterministic TypeScript and does not call an LLM.

## System diagram

```mermaid
flowchart TD
    Visitor --> Landing[Landing page]
    Landing --> Analyzer[Workload analyzer]
    Analyzer --> Manual[Manual workload rows]
    Analyzer --> Intake[POST /api/intake]
    Intake --> Validate[Input limits and IP hash]
    Validate --> NeonBudget[Neon atomic rate and budget reservation]
    NeonBudget --> Gemini[Google Gemini]
    Gemini --> Parse[Parse JSON and validate with Zod]
    Parse --> Review[Editable extracted fields]
    Manual --> Engine[Deterministic TypeScript cost engine]
    Review --> Engine
    Engine --> Results[Costs, alternatives and savings breakdown]
    Results --> Save[POST /api/reports]
    Save --> RequestValidation[Validate lead and workload]
    RequestValidation --> Recalculate[Recalculate costs on server]
    Recalculate --> Transaction[Neon transaction function]
    Transaction --> PublicReport[Unique public report URL]
    PublicReport --> SharePage[Public report and dynamic OG image]
    Transaction --> Email[Optional Resend email]
```

## Data flow: plain English to saved report

1. A visitor opens the analyzer and enters one or more workload lines manually, or chooses the optional plain English intake.
2. The browser stores form state locally so a reload does not erase the current analysis.
3. For AI intake, the browser sends a description to `POST /api/intake`. The route enforces the request body and description limits, hashes the client IP, and asks Neon to reserve the request budget atomically.
4. If the request is allowed, the server calls Gemini with a JSON extraction prompt. The response is parsed and validated against the Zod intake schema. Invalid output, provider errors, and timeouts return a manual entry fallback message.
5. The visitor reviews and edits extracted fields. Values inferred by the model are marked; missing values remain blank.
6. The TypeScript cost engine reads the dated pricing catalog and calculates current spend, eligible optimization scenarios, and savings contributions. It does not accept cost figures from Gemini.
7. When a visitor chooses to save a report, the browser submits the workload and lead details to `POST /api/reports`.
8. The server validates the request, hashes the IP, applies the persistent lead capture limit, and recalculates the report from the server side catalog.
9. A Neon PostgreSQL function writes the public report payload and private lead record in one transaction. The public report contains workload and cost information; email, company, role, and spend band remain in the private lead table.
10. The API returns a unique public URL. Resend delivery is attempted separately. Email failure does not roll back an already saved report.

## Stack choices

- **Next.js App Router:** one application serves the landing page, analyzer, API routes, public report pages, and dynamic social image route.
- **React:** supports the interactive multi row analyzer and editable extraction review.
- **TypeScript:** makes workload, pricing, quality tiers, and savings structures explicit and keeps the calculator reviewable.
- **Zod:** validates untrusted intake output and report requests at server boundaries.
- **Neon PostgreSQL:** provides persistent reports, private lead records, rate limit windows, and daily Gemini budget reservations. SQL functions make reservation and report creation atomic.
- **Google Gemini:** extracts structured fields from optional plain English input. It is not used for cost calculation or recommendations.
- **Resend:** optional transactional email delivery for a saved report.
- **Vitest and GitHub Actions:** automate regression checks and run lint, type checking, tests, and production build.

## Deterministic cost engine

The cost engine applies a controlled sequence:

1. Calculate the current workload cost from the dated provider pricing catalog.
2. Compare a full model downgrade with the assumed 20% easy request routing scenario. Only one model strategy is selected for a workload; the same traffic is not discounted by both.
3. Separate batch eligible requests from regular requests.
4. Apply provider specific batch rates only to eligible batch traffic.
5. Apply prompt caching only where the catalog contains usable cache pricing and the calculation has the required assumptions.
6. Apply the assignment's flat 20% committed capacity discount only to eligible regular traffic.
7. Reconcile the savings contribution breakdown with total monthly savings.

This order prevents the same request from receiving incompatible discounts. The 20% routing share, cache write share, and 20% committed capacity reduction are scenario assumptions, not observed production behavior or a Meterline commercial offer.

## Bounded AI spend and abuse protection

The intake route currently enforces:

- Maximum description length: 5,000 characters.
- Maximum request body: 12 KB.
- Maximum Gemini output: 1,024 tokens.
- Provider timeout: 60 seconds.
- Persistent intake limit: 10 requests per IP per 60 seconds.
- Shared daily Gemini spend cap: $5 across the application.

Before Gemini is called, the route estimates an upper bound using the request prompt, maximum output, catalog pricing, and a 2x safety factor. Neon locks the daily budget row while checking and reserving the amount, preventing concurrent requests from spending the same remaining budget. On response, usage is settled. Missing usage metadata consumes the full reservation. An overage is not silently released; it remains reserved for reconciliation.

The report route currently allows five report submissions per IP in a rolling one hour window. When the limit is reached, it returns HTTP 429 with a wait one hour message. This is intentional abuse protection. It is separate from Gemini's per minute intake limit and from Resend email delivery.

These controls apply to requests routed through this application and its configured Gemini key. They do not restrict usage made directly against the same provider key outside the application.

## Storage and privacy boundaries

- `optiq_reports` stores sanitized public report payloads.
- `optiq_leads` stores email, optional company, role, spend band, and lead intent.
- `optiq_ip_rate_limits` stores hashed IP identifiers, route keys, and timestamps.
- `optiq_daily_llm_budget` and `optiq_llm_intake_requests` track daily actual and reserved Gemini usage.
- The report page reads the public payload and does not expose private lead fields.
- Database access is server side through `DATABASE_URL`; never expose it through a `NEXT_PUBLIC_*` variable.
- Report URLs are public bearer links. Anyone who has a URL can view its workload and savings summary. Users should not enter confidential prompts, secrets, or personal data.

Resend is an optional delivery step. A successful database save and a successful email send are separate outcomes. The Resend testing sender only permits delivery to the account owner's email address; delivery to other recipients requires a verified domain and a sender address on that domain.

## Scaling to 10,000 reports per day

The current application is an MVP and has not been load tested at 10,000 reports per day. Before targeting that volume, I would:

1. Load test report creation and public report reads with realistic payload sizes and concurrency.
2. Measure Neon connection, query latency, transaction contention, and compute utilization before choosing a larger compute size or read replicas.
3. Move email delivery to a durable background queue with bounded retries and idempotency, so provider latency does not extend the report request.
4. Add retention and cleanup jobs for expired reports, old rate limit rows, and settled intake reservations.
5. Add indexes only after inspecting real query plans and access patterns.
6. Cache immutable, versioned pricing catalog data and store the catalog version used by each report.
7. Instrument report creation success, 429 rate, database latency, Gemini reservation versus actual spend, schema failures, email acceptance, and public report read latency.
8. Add alerts for budget settlement failures, unusual request spikes, provider errors, and database availability.

These are proposed scale up steps, not claims that the current deployment has demonstrated this capacity.
