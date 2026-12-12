# Optiq AI Architecture

## Overview

Optiq AI is a Next.js App Router application. The browser collects workload inputs and displays results. Server routes handle Gemini intake, report creation, private lead storage, and report email. Cost calculations run in TypeScript on the server again before a report is saved.

## Request flow

```mermaid
flowchart TD
    V[Visitor] --> H[Landing page]
    H --> A[Workload analyzer]
    A -->|Manual entry| F[Editable workload rows]
    A -->|Plain English opt in| I[POST /api/intake]
    I --> S[Input and IP checks]
    S --> B[Atomic Supabase budget reservation]
    B --> G[Gemini API]
    G --> Z[Parse JSON and validate with Zod]
    Z --> F
    F --> C[Deterministic TypeScript cost engine]
    C --> R[Current cost, optimized cost and savings]
    R --> U[Results and alternatives]
    U -->|Save report| P[POST /api/reports]
    P --> X[Validate and recalculate on server]
    X --> D[Atomic report and private lead insert]
    D --> Q[Public report URL]
    Q --> W[Public report page and dynamic OG image]
    D --> E[Optional Resend email]
```

## Workload data

Each workload contains a provider and model, requests per month, average input and output tokens per request, task type, quality requirement, repeated prefix share, and batch eligible share. Multiple rows are supported. The form is saved in browser local storage so a reload does not remove the visitor's inputs.

The intake prompt asks Gemini to return structured workload rows. Unknown values are represented as null. The response is validated with Zod before it reaches the browser. The interface marks inferred fields inline; an empty field stays empty until the visitor reviews and fills it. A failed or unconfigured intake returns the visitor to manual entry.

## Cost engine

The calculator reads the dated catalog in `src/lib/pricing-catalog.ts`. It calculates input and output token costs and then compares two model strategies:

1. A full workload downgrade to the cheapest documented quality tier that satisfies the visitor's selected quality requirement.
2. An assumed routing split in which 20% of the requests are considered simple enough for an economical model.

Only one model strategy can be selected for a workload. The 20% routing split is a scenario assumption, not a live classifier. The visitor should validate the suggested model on their own evaluation set.

After that choice, the calculator separates batch eligible traffic from regular traffic. Prompt caching applies only to regular traffic and only where the cache token price can be calculated. Batch rates apply only to batch traffic. The assumed 20% committed capacity discount applies only to regular traffic. Batch requests therefore do not receive the commitment discount as well. The result records model downgrade, routing, caching, batch, and commitment contributions separately.

Task tiers are qualitative placements supported by the provider references and judgement recorded in `MODEL_TIERS.md`. They are not cross provider benchmark scores or a promise of equivalent output quality.

## AI cost and request controls

The Gemini route is server side only. The API key is read from `GEMINI_API_KEY` and is never sent to the browser.

Current controls:

- Description maximum: 5,000 characters.
- Request body maximum: 12 KB.
- Gemini maximum output: 1,024 tokens.
- Provider request timeout: 60 seconds.
- Persistent IP rate limit: 10 intake requests per IP per minute.
- Daily shared Gemini spend cap: $5 for the configured application.
- Every request reserves an estimated upper bound in Supabase before Gemini is called. The reservation uses the UTF-8 request byte length, maximum output tokens, current catalog rates, and a 2x safety factor.
- The database locks the day's budget row while checking and reserving funds, so concurrent requests cannot independently spend the same remaining budget.
- On completion, actual usage metadata is settled. Thinking tokens are included in output usage. When usage metadata is missing, the full reservation is charged. If actual usage exceeds its reservation, the reservation is left locked for reconciliation instead of releasing uncertain budget.

If Supabase or the hash secret is missing, AI intake fails closed and the manual calculator remains available. The hard cap applies to calls sent through this application's route and Gemini key; it does not limit usage made directly with the same key outside this application.

## Reports and privacy

The browser sends workload fields and the visitor's lead details to `POST /api/reports`. The server validates the workload, recalculates cost from the catalog, checks the lead intent thresholds, and creates the public report and private lead in one database transaction.

- `optiq_reports` stores the sanitized workload and savings payload.
- `optiq_leads` stores email, optional company, role, spend band, and lead intent.
- The public report reads only `public_payload`; it does not select the private lead row.
- Email delivery uses Resend when `RESEND_API_KEY` and `EMAIL_FROM` are configured. Without them, the report is still saved and the public link is returned.
- The report page creates Open Graph and Twitter metadata using a dynamic image route.

The report route has a persistent IP limit of five submissions per hour. Lead and budget tables have RLS enabled, and public anonymous/authenticated table access is revoked. Server routes use `SUPABASE_SERVICE_ROLE_KEY`; it must never be exposed with a `NEXT_PUBLIC_` variable.

## Why this stack

- **Next.js App Router:** the public pages, API routes, share page, and dynamic image route live in one TypeScript application.
- **React:** the analyzer supports editable multi-row inputs and stateful results.
- **TypeScript:** the cost engine uses explicit types for workload, pricing, quality tiers, and savings breakdowns.
- **Zod:** validates the AI response and report requests at the server boundary.
- **Supabase Postgres:** stores private leads, public report payloads, IP rate windows, and daily budget reservations.
- **Vitest:** verifies cost calculations, discount interactions, pricing lookups, intake limits, report privacy, and schema validation.

## Scale considerations: 10,000 reports per day

The current routes and schema are an MVP, not a load test at 10,000 reports per day. Before that volume, I would:

- Use connection pooling and measure PostgREST throughput against the expected report write/read rate.
- Add a background queue for outbound email and retries, rather than holding the report request open for an email response.
- Add expiry and cleanup jobs for reports, old rate limit rows, and settled intake records.
- Add indexes based on observed query plans and report lookup patterns.
- Cache the read-only pricing catalog at the application layer and version each saved report with its catalog check date.
- Add dashboards for Gemini reserved versus actual spend, settlement failures, provider latency, report errors, and email delivery.
- Load test report creation and public report reads before selecting database compute size or adding read replicas.

These are scale-up tasks, not claims about tested capacity.
