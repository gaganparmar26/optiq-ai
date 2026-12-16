# Project Retrospective

> Draft self assessment prepared from the repository evidence available on 2026-12-16. The author should review the scores and wording before submission and change anything they cannot personally defend.

## 1. The hardest bug and how it was found

The hardest production issue was the AI intake failure, because its initial error message did not identify whether Gemini, the database, or response validation was responsible. The first investigation focused on the spend guard. The public health endpoint showed that the database URL existed, but its target did not match the actual Neon production project. I compared the host, database, username, and pooler status with the Neon project that had been verified directly. After correcting the Vercel connection target, the health endpoint confirmed the database, required tables, reservation function, and permissions. I also smoke tested the reservation and settlement functions and settled the small test reservation.

A second issue remained: Gemini requests reached the provider, but the response was rejected by the strict schema. The generic client error did not justify guessing at the payload. I inspected the prompt and parser, added normalization for common task/quality wording and numeric or snake case field variants, and added regression tests. I then tested the live extraction flow with a production workload and confirmed that it worked. The main lesson was to isolate the failure layer with safe diagnostics rather than disable the spend guard or weaken validation until anything passed.

## 2. A decision reversed during the week

The original database integration used Supabase. The account already had a Supabase project used by another product, so reusing it would have mixed unrelated application data and credentials. The database decision was reversed and Optiq AI was moved to its own Neon PostgreSQL project. That required more than changing an environment variable: the SQL schema, server only client, spend reservation, settlement, persistent rate limit, report creation, public report reads, tests, and setup documentation all had to agree on the new database.

The move exposed an important weakness in the first health check. It treated a non empty connection string as evidence that the database was ready. The diagnostic was improved to actually connect and inspect the required tables and functions, then later reduced to service readiness only so internal database identifiers were not exposed publicly. The trade off was extra migration work in exchange for a clearly separated database and one server side Postgres access path. This also made the README and architecture documentation need a full correction; old Supabase references were not harmless because they described a different system from the code.

## 3. How the intake prompt evolved

The prompt has one job: convert a workload description into editable form values. It must not calculate costs or recommend models. An early strict parser accepted only exact enum values, JSON numbers, and camel case keys. A reproducible regression input that failed that parser is a workload row with `requests: "10,000"`, `input_tokens: "1,200"`, `task_type: "code generation"`, `quality_tier: "balanced"`, and `repeated_prefix_percentage: "30%"`. The original schema rejected these natural variations even though they were understandable workload details.

The fix was not to accept arbitrary data. A normalization layer now maps known aliases, numeric strings, percentage strings, task descriptions, and quality labels into the same restricted Zod schema. Unsupported task and quality values, invalid ranges, and malformed structures are still rejected. Missing values become null and the browser leaves them blank. The production error only exposed a generic validation message; the raw user workload response was not saved because retaining it would introduce avoidable privacy risk. Regression tests cover the reproducible shape instead of presenting it as a captured production response.

## 4. How AI coding tools were used

ChatGPT was used as a coding assistant for debugging, implementation planning, test design, documentation review, and direct repository changes. It helped inspect the current GitHub files, compare implementation with the assignment checklist, and identify inconsistencies such as the stale Supabase documentation and an unused SDK dependency. It was not treated as an authority for provider prices, actual model availability, or user research. Those details were checked against provider documentation or left explicitly unverified.

One important failure during development was an earlier suggested replacement of the Analyze page with a model options object. That removed the page component and caused the production build to fail. GitHub Actions caught the problem; the actual committed file was inspected and restored before further work. The same principle applies to the cost engine: suggestions from an AI tool are not accepted unless the formula, tests, and official pricing sources support them. The tool did not conduct the customer conversations, create the participants' quotes, or measure Lighthouse scores. Those remain human evidence requirements.

## 5. Self rating

These are conservative suggested scores based on the evidence currently recorded. The author should keep them only if they match their own assessment and can explain the evidence in an interview.

- **Discipline: 7/10** — The core product, deployment, and documentation progressed across the recorded work days. The inspected Git history currently contains commits on three India calendar dates, 13, 14, and 16 December 2026, below the assignment's five day target.
- **Code quality: 8/10** — The project has a deterministic cost engine, schema validation, privacy boundaries, and an 85 test automated suite with CI. Provider pricing accuracy and remaining production edge cases still require ongoing review.
- **Design sense: 8/10** — The deployed product has a complete analysis and report flow, documented product screenshots, and a reported mobile Lighthouse score of 100 for Accessibility. The manual checks were also reported complete by the author, though broader device and assistive technology coverage is not independently recorded.
- **Problem solving: 8/10** — Production database connectivity and Gemini response normalization issues were isolated and fixed with regression coverage rather than bypassing validation or spend controls.
- **Product thinking: 9/10** — The product gives a team a practical path from workload details to cost estimates, optimization options, and a shareable report. The price drop request also captures a clear follow up need. Three interview notes are now written, but the QA Analyst role does not match the roles listed in the brief, and the developer's responsibility for the client API bill still needs confirmation. Automatic price monitoring is not implemented; it is an optional bonus feature.

Do not claim a Lighthouse score, customer insight, or test result unless it has been measured or recorded. A lower rating with specific evidence is stronger than a high rating without proof.
