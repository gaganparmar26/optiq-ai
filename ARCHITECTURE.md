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
6. The cost engine looks up the selected model and calculates input and output token costs. It selects either a full model downgrade or an assumed 20% easy request routing scenario, never both for the same workload.
7. Caching is applied only to regular traffic with a published cache price, batch discounts only to batch eligible traffic, and the assumed 20% committed capacity discount only to regular traffic. These traffic buckets are kept separate to avoid double counting.
8. The results UI shows current spend, optimized spend, monthly and annual savings, per lever contributions, selected optimization strategy, and up to three cheaper alternatives whose documented task tier meets the quality requirement.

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
2. Find the lowest cost alternative whose documentation based task tier meets the visitor's quality requirement.
3. Compare the full workload downgrade against a routing scenario that sends an assumed 20% of simple requests to an economical model. Choose only one strategy for the workload; the two strategies are never stacked.
4. Split each selected model traffic segment into batch eligible and regular traffic.
5. Apply prompt caching to the repeated input prefix on regular traffic only, and only when the provider has a supported cache token rate and the calculator can model its cost.
6. Apply the batch multiplier to batch eligible traffic only.
7. Apply the assumed 20% committed capacity discount to regular traffic only. Batch traffic is excluded so the same request does not receive both batch and commitment discounts.
8. Sum the traffic segments. The savings breakdown records model downgrade or routing, caching, batch, and commitment savings as separate non overlapping contributions.

Quality tiers are qualitative placements based on provider documentation and explicit judgement, not independent numeric benchmark scores. The product does not claim that models are equivalent; users should evaluate candidates on their own task data.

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
