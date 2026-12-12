# Optiq AI Architecture

## System overview

Optiq AI is a Next.js application that accepts structured workload inputs or extracts them from plain English, then estimates cost using deterministic TypeScript code.

Current request flow:

    Visitor
      |
      v
    Next.js landing page and /analyze page
      |
      +-----------------------------+
      |                             |
      v                             v
    Manual workload form        POST /api/intake
      |                             |
      |                         Input length check
      |                         In-process IP rate limit
      |                         Gemini API call (server only)
      |                         JSON parse and Zod validation
      |                             |
      +-------------+---------------+
                    |
                    v
             Editable workload rows
                    |
                    v
          Deterministic cost engine
                    |
                    v
        Pricing catalog and assumptions
                    |
                    v
            Cost analysis results

The application does not use an LLM for pricing, cost calculations, or model recommendations. Those operations are deterministic code.

## Data flow

1. The visitor opens the landing page and navigates to the workload analyzer.
2. The visitor either enters workload values manually or sends a plain English description to the server side intake route.
3. The intake route enforces a maximum description length, calls Gemini using a server side environment variable, parses the returned JSON, and validates it with Zod.
4. Extracted fields are placed into the same editable form as manual input. Values inferred by the model are listed for review. Unknown values remain blank and must be supplied by the visitor.
5. The visitor submits the reviewed workload rows.
6. The cost engine looks up the selected model and calculates input and output token costs, then applies only supported catalog levers according to the documented order.
7. The results UI shows current spend, estimated optimized spend, monthly savings, annualized savings, applied levers, and available benchmark based alternatives.

Workloads are currently persisted in browser local storage. They are not saved to a server database.

## Stack rationale

- **Next.js App Router:** one codebase serves the landing page, analyzer, and server side intake route.
- **TypeScript:** workload, pricing, and result types make the calculator easier to audit and test.
- **React:** supports editable multi line workload entry and results updates.
- **Tailwind CSS:** provides responsive styling without a prebuilt dashboard template.
- **Zod:** validates data returned by the LLM at the server boundary.
- **Vitest:** tests deterministic calculations, pricing lookup, workload validation, and AI response schemas.

## LLM cost and latency bounds

Implemented controls:

- AI description length is limited to 5,000 characters.
- Gemini generation is limited to 1,024 output tokens.
- The request has a 60 second abort timeout.
- The server route has an in process limit of 10 requests per IP per minute.
- The Gemini key is read only on the server from GEMINI_API_KEY.
- Failed, timed out, or invalid AI responses return a manual form fallback.

Important production gap:

The current rate limit is stored in process memory and is not shared between server instances. A hard, durable $5 per day provider spend cap has not been implemented. The application must not be exposed as a public, unrestricted AI endpoint until a persistent limiter and atomic daily budget reservation are added. The assignment requirement is a hard cap, not just an estimate.

## Current cost engine order

1. Calculate list input and output token cost for the selected model.
2. Split traffic into batch eligible and regular traffic.
3. Apply prompt caching to the repeated input prefix on regular traffic only, where a supported cache price exists.
4. Apply the batch multiplier to batch eligible traffic only.
5. Apply the assumed 20% committed capacity discount to regular traffic only. Batch traffic is excluded so the same traffic does not receive both batch and commitment discounts.
6. Sum the resulting regular and batch traffic costs.

Model downgrade and intelligent routing are not currently included in the optimized total. Benchmark backed recommendations are also unavailable because the benchmark profile list is empty.

## Scaling to 10,000 reports per day

Before scaling, I would add:

- Supabase Postgres for durable reports, lead records, usage reservations, and audit events.
- An atomic database function that reserves a conservative maximum cost before every LLM call and rejects calls that would exceed the $5 daily budget.
- Shared IP rate limiting in Postgres or a dedicated distributed rate limiter.
- A queue for report email delivery and other non interactive work.
- Stateless Next.js instances behind a CDN, with cached read only pricing catalog data.
- Database indexes and retention policies for public report lookup.
- Monitoring for request latency, schema failures, provider errors, budget reservations, and email delivery.

These components are planned and are not represented as implemented features today.
