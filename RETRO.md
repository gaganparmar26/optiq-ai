# Project Retrospective

> Draft based on the work and debugging events recorded during development. Review every paragraph and change anything that does not match your own recollection. The self ratings at the end must be completed by the author.

## 1. The hardest bug and how it was found

The hardest bug in this build was not a pricing calculation. It was a broken Next.js route that only became obvious when the repository was pushed to GitHub. The Analyze page had accidentally been replaced with a short model options object instead of a React page component. Locally, earlier checks had passed against a different copy of the file, which made the failure confusing. The first visible CI errors pointed into generated Next.js type files, so the initial suspicion was that Cache Components or route parameter validation was responsible. The useful step was to inspect the actual committed file and the full GitHub Actions log rather than editing generated files. The Analyze page in the repository was only a few hundred bytes and did not export a page component. Restoring a full page fixed the missing module error. CI then caught a separate React lint rule about updating state directly inside an effect. That was fixed by deferring browser storage hydration to a microtask. The lesson was to treat CI as the source of truth for the exact commit and inspect the source file named by the compiler before changing framework configuration.

## 2. A decision reversed during the week

The development environment changed from Android Termux to a Windows laptop with VS Code. Termux made it possible to start the project quickly on a phone, but dependency installation, build diagnostics, and large file edits became difficult to manage on a small screen. The project was therefore packaged without node_modules, build output, environment files, or Git metadata and transferred to the laptop. This introduced a short setup cost because the dependencies had to be installed again, but it provided a more reliable workflow for TypeScript checks, GitHub commits, and reading CI logs. The transfer also exposed the importance of keeping the environment file out of the archive and repository. The decision was not to abandon the phone copy; it remains a backup. The laptop and GitHub main branch are now the working source of truth. This trade off improved reviewability and debugging, although it means local changes must be synchronized with GitHub before further work.

## 3. How the intake prompt evolved

The intake prompt was designed to return structured workload rows, not cost estimates. It explicitly lists the permitted task and quality values, asks for numeric request and token counts, and instructs the model to return null when information is unknown. It also asks for an inferredFields list so the interface can distinguish directly stated values from interpretations. A short test description included 10,000 monthly requests, 1,000 input tokens, 300 output tokens, 30% repeated prompt share, and 20% batch eligible traffic. The model produced one workload and marked quality as inferred because the description did not state a quality requirement. That result exposed an interface issue: an earlier frontend mapping silently defaulted missing quality to good_enough. The form was changed so missing values remain blank and require user review before calculation. This preserves the difference between what the visitor said and what the model inferred. A provider or model that cannot be identified also remains blank rather than being silently assigned.

## 4. How AI coding tools were used

ChatGPT was used as a coding assistant for debugging, implementation planning, test design, and documentation drafts. The tool was useful for explaining compiler output and proposing focused changes, but its suggestions were not treated as authoritative. One important mistake was a suggestion to replace the entire Analyze page with a modelOptions object. That removed the default page component and caused the production build to fail with a TypeScript error saying that the page file was not a module. The error was caught by the GitHub Actions production build after lint, type checking, and the existing unit tests had passed. The fix was to restore the full page, bind the model dropdown to the pricing catalog, and re run CI. Pricing suggestions from AI also require manual checking against official provider pages because model IDs, cache rules, and prices can change. The boundary is that AI may assist with code and documentation, but real user interviews, pricing evidence, benchmark placements, and production test results must be verified rather than accepted from a generated answer.

## 5. Self rating

I have left the scores open rather than assigning myself marks without the author's judgement. The score should reflect the work that was actually completed during the six day window, not the size of the feature list or the number of commits. A score of 1 means the skill was rarely demonstrated in this build; a score of 10 means it was demonstrated consistently and supported by concrete evidence. The evidence sentence should name one decision, implementation, test, user observation, or missed target. Avoid using the same example for every category.

Before submitting, replace each bracketed field with a personal score from 1 to 10 and one specific sentence. The reviewer should be able to check the evidence against the repository or the build log.

- **Discipline:** [score / 10] — [evidence from actual daily build log, issue tracking, and follow through]
- **Code quality:** [score / 10] — [evidence from TypeScript structure, input validation, cost engine tests, security review, and known gaps]
- **Design sense:** [score / 10] — [evidence from the real landing page and analyzer screens, responsive behaviour, and any Lighthouse or accessibility checks completed]
- **Problem solving:** [score / 10] — [evidence from one concrete bug, the investigation, the fix, and the regression test]
- **Product thinking:** [score / 10] — [evidence from one user problem, the trade off chosen, the report or lead flow, and any genuine customer feedback]

Do not claim a Lighthouse score, customer insight, or test result unless it was actually measured. A lower score with a clear reason is more credible than a high score without evidence.
