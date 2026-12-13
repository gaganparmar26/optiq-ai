# Optiq AI Architecture

## Overview
Optiq AI estimates monthly LLM API spending and identifies potential cost optimization opportunities.

## Current stack
- Next.js with App Router
- TypeScript
- Tailwind CSS
- Vitest
- Supabase integration: planned
- Server side LLM intake: planned

## Application structure
- `src/app/page.tsx`: Landing page
- `src/app/analyze/page.tsx`: Workload analysis interface
- `src/lib/cost-engine.ts`: Deterministic cost calculations
- `src/lib/pricing-catalog.ts`: Model pricing records
- `src/lib/recommendation-engine.ts`: Model recommendation logic
- `src/lib/model-benchmarks.ts`: Benchmark metadata

## Cost calculation flow
1. Read workload and model pricing.
2. Calculate input and output token costs.
3. Separate batch eligible and regular traffic.
4. Estimate prompt caching savings on regular traffic.
5. Estimate batch discounts on batch traffic.
6. Apply committed capacity assumption to regular traffic.
7. Calculate monthly and annual savings.

## Security principles
API keys must remain server side. Validate user input, limit request sizes, apply rate limits and enforce a daily LLM spend cap.

## Planned architecture
Add validated AI intake, persistent lead storage, shareable reports and transactional email.
