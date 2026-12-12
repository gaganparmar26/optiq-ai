# Go to Market

## Primary customer

The first target is a **Senior Software Engineer or Engineering Manager at a seed to Series B B2B SaaS company** that has shipped at least one LLM powered feature and pays for hosted model APIs. This is narrower than "AI startups": the buyer has production traffic, an API bill, and enough control over model selection to act on an optimization report.

## Trigger moment and search intent

The highest intent moment is shortly after an engineering or finance review reveals that the LLM line item has grown faster than usage, or when a team is preparing its next budget. The person may search for phrases such as "reduce OpenAI API cost", "LLM prompt caching savings", "cheaper model for classification", or "GPT API monthly cost calculator". The product should meet that moment with a fast, no login estimate rather than asking for an email before showing value.

## Positioning

Optiq AI is a transparent first pass, not a promise that every cheaper model is equivalent. It takes the team's current models, monthly request volume, input and output tokens, task type, quality preference, repeated prefix share, and batch eligible traffic. It estimates costs from a dated pricing catalog and explains the assumptions behind model downgrade, routing, caching, batch, and committed capacity. Model alternatives use task-specific qualitative tiers from provider documentation; the UI shows the tier and trade off, and asks teams to validate candidates on their own evaluation set.

## First 100 users in 30 days without paid advertising

The plan is to use one founder led distribution loop:

1. Publish a clear technical launch post with a reproducible example showing how a workload changes when caching or batch pricing is available. Label every assumed value.
2. Share the tool in relevant technical communities such as Hacker News, r/LocalLLaMA, r/SaaS, and MLOps community spaces, following each community's self promotion rules. Do not post the same generic link repeatedly.
3. Answer existing questions about token pricing, prompt caching, and model selection with useful worked examples. Link to Optiq AI only when it directly answers the question.
4. Contact engineers and engineering managers at seed and Series A SaaS companies through personal professional networks. Ask them to run one workload through the calculator and provide feedback; do not imply a prior customer relationship.
5. Ask each tester whether the report is understandable and whether the assumptions match their production workload. Prioritize fixing confusing inputs and unsupported pricing before adding growth features.

A reasonable 30 day target is 100 completed workload analyses, 20 feedback conversations, 10 shared reports, and 5 qualified Meterline conversations. These are goals, not achieved metrics.

## One Meterline only channel

Meterline can offer a follow up capacity review to teams that voluntarily share a report showing more than $1,000 in estimated monthly savings. The report should explain that the 20% committed capacity discount is an assignment assumption and that an actual offer depends on contract terms and workload fit.

## Week one success criteria

The first week should focus on 20 completed analyses, five detailed feedback sessions, fewer than 5% avoidable form validation failures, and at least three users who can correctly explain the difference between list price savings and assumed committed capacity savings. If users misunderstand the estimates, improve the model before increasing traffic.
