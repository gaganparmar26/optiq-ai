# Project Retrospective

> Draft for the author to review. It is based on repository changes and debugging events recorded during development. Edit anything that does not match your own recollection. The assignment's self ratings must be completed by the author.

## 1. The hardest bug and how it was found

The hardest production issue was the AI intake failure, because its initial error message did not identify whether Gemini, the database, or response validation was responsible. The first investigation focused on the spend guard. The public health endpoint showed that the database URL existed, but its target did not match the actual Neon production project. I compared the host, database, username, and pooler status with the Neon project that had been verified directly. After correcting the Vercel connection target, the health endpoint confirmed the database, required tables, reservation function, and permissions. I also smoke tested the reservation and settlement functions and settled the small test reservation.

A second issue remained: Gemini requests reached the provider, but the response was rejected by the strict schema. The generic client error did not justify guessing at the payload. I inspected the prompt and parser, added normalization for common task/quality wording and numeric or snake case field variants, and added regression tests. The user then confirmed that live AI extraction worked. The main lesson was to isolate the failure layer with safe diagnostics rather than disable the spend guard or weaken validation until anything passed.

## 2. A decision reversed during the week

The original database integration used Supabase. The account already had a Supabase project used by another product, so reusing it would have mixed unrelated application data and credentials. The database decision was reversed and Optiq AI was moved to its own Neon PostgreSQL project. That required more than changing an environment variable: the SQL schema, server only client, spend reservation, settlement, persistent rate limit, report creation, public report reads, tests, and setup documentation all had to agree on the new database.

The move exposed an important weakness in the first health check. It treated a non empty connection string as evidence that the database was ready. The diagnostic was improved to actually connect and inspect the required tables and functions, then later reduced to service readiness only so internal database identifiers were not exposed publicly. The trade off was extra migration work in exchange for a clearly separated database and one server side Postgres access path. This also made the README and architecture documentation need a full correction; old Supabase references were not harmless because they described a different system from the code.

## 3. How the intake prompt evolved

The prompt has one job: convert a workload description into editable form values. It must not calculate costs or recommend models. An early strict parser accepted only exact enum values, JSON numbers, and camel case keys. A reproducible regression input that failed that parser is a workload row with `requests: "10,000"`, `input_tokens: "1,200"`, `task_type: "code generation"`, `quality_tier: "balanced"`, and `repeated_prefix_percentage: "30%"`. The original schema rejected these natural variations even though they were understandable workload details.

The fix was not to accept arbitrary data. A normalization layer now maps known aliases, numeric strings, percentage strings, task descriptions, and quality labels into the same restricted Zod schema. Unsupported task and quality values, invalid ranges, and malformed structures are still rejected. Missing values become null and the browser leaves them blank. The production error only exposed a generic validation message; the raw user workload response was not saved because retaining it would introduce avoidable privacy risk. Regression tests cover the reproducible shape instead of presenting it as a captured production response.

## 4. How AI coding tools were used

ChatGPT was used as a coding assistant for debugging, implementation planning, test design, documentation review, and direct repository changes. It helped inspect the current GitHub files, compare implementation with the assignment checklist, and identify inconsistencies such as the stale Supabase documentation and an unused SDK dependency. It was not treated as an authority for provider prices, actual model availability, or user research. Those details were checked against provider documentation or left explicitly unverified.

One important failure during development was an earlier suggested replacement of the Analyze page with a model options object. That removed the page component and caused the production build to fail. GitHub Actions caught the problem; the actual committed file was inspected and restored before further work. The same principle applies to the cost engine: suggestions from an AI tool are not accepted unless the formula, tests, and official pricing sources support them. The tool did not conduct the three required customer conversations, create genuine quotes, or measure Lighthouse scores. Those remain human evidence requirements.

## 5. Self rating

The scores below are intentionally not filled in by an assistant. The author should rate the work based on the full six day window and evidence they can personally defend in an interview.

- **Discipline:** [score / 10] — [one sentence backed by the actual daily log and commit history]
- **Code quality:** [score / 10] — [one sentence backed by tests, types, architecture, and known gaps]
- **Design sense:** [score / 10] — [one sentence backed by real screenshots, responsive behaviour, and measured accessibility]
- **Problem solving:** [score / 10] — [one sentence backed by the production database and AI validation fixes]
- **Product thinking:** [score / 10] — [one sentence backed by real customer conversations and product decisions]

Do not claim a Lighthouse score, customer insight, or test result unless it has been measured or recorded. A lower rating with specific evidence is stronger than a high rating without proof.
