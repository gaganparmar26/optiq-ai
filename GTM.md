# Go to Market

## Beachhead customer

The first target is a **Senior Software Engineer, Staff Engineer, or Engineering Manager at a seed to Series B B2B SaaS company** with at least one production feature powered by hosted LLM APIs. The company has recurring traffic, a meaningful API bill, and an engineering lead who can influence model selection and infrastructure spend. A founder or CTO at a 10 to 80 person SaaS company is a secondary buyer when there is no dedicated platform team.

This is narrower than "AI startups". The target user owns a production service, can access usage or billing data, and is accountable for reliability as well as cost.

## Trigger moment and search intent

The highest intent moment is after an engineering or finance review reveals that the LLM line item is growing faster than product usage. Other triggers include a feature moving from prototype to production, a provider price change, or a budget planning cycle.

Likely searches include "reduce OpenAI API cost", "LLM prompt caching savings", "cheaper model for classification", and "LLM API cost calculator". At that moment, the user needs a fast estimate, not a login wall or an immediate sales call. Optiq AI therefore shows a result before asking for contact information.

## Positioning and trust

Optiq AI is a transparent first pass for workload cost decisions. It collects current models, monthly request volume, input and output tokens, task type, quality requirement, repeated prefix share, and batch eligible traffic. It explains current spend and potential savings from model downgrade, routing, caching, batch, and committed capacity.

The product must not promise that a cheaper model is equivalent. Task tiers are qualitative placements informed by provider documentation and engineering judgement. Users should test candidates against representative prompts before changing production traffic. Prices are dated snapshots, not live quotes. The 20% committed capacity reduction is an assignment assumption, not a Meterline offer.

## First 100 users in 30 days without paid budget

Use one founder led technical distribution motion.

1. Publish a technical launch post with a reproducible workload example. Show token volume, provider rates, and how caching or batch changes the estimate. Label every assumption.
2. Share the post in relevant spaces such as Hacker News, r/LocalLLaMA, r/SaaS, and MLOps communities, following each community's self promotion rules.
3. Answer existing questions about token pricing, caching, batch processing, and model selection with useful worked examples. Link to Optiq AI only when it directly helps.
4. Personally invite engineers and engineering managers in the founder's network to test one workload. Ask permission to observe where the form or report is confusing.
5. Ask testers which assumptions they distrust and what evidence they would need before changing a production model.

The 30 day target is 100 completed analyses, 20 feedback conversations, 10 voluntarily shared reports, and five qualified Meterline conversations. These are goals, not achieved results. If users cannot estimate token counts, pause promotion and improve the input experience before seeking more traffic.

## One channel only Meterline can use

Meterline can offer a capacity fit review to a user who voluntarily saves a report showing more than $1,000 in estimated monthly savings. The call to action must explain that the report is an estimate and that eligibility, discount depth, and contract terms require a separate review. The calculator should remain useful even when a user is not a fit.

## Week one success criteria

A useful first week target is 20 completed analyses, five feedback sessions, fewer than 5% avoidable validation failures, and three users who can explain the difference between list price savings and the assumed committed capacity discount. These are proposed thresholds, not measured performance.

The strongest signal is whether an engineer trusts the assumptions enough to use the report in a real cost discussion. If users reject the model tiers or cannot reconcile estimates with billing data, improve the evidence and transparency before increasing distribution.