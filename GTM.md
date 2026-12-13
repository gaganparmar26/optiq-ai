# Go to Market

## Beachhead customer

The first target is a **Senior Software Engineer, Staff Engineer, or Engineering Manager at a seed to Series B B2B SaaS company** with at least one customer facing feature powered by hosted LLM APIs. The company is large enough to have recurring production traffic but small enough that an engineering lead can still influence model selection, prompt design, and infrastructure spend without a long procurement process.

The user is not simply someone curious about AI. They own a production service, can access usage or billing data, and are accountable for reliability and cloud cost. A founder or CTO at a 10 to 80 person SaaS company is a secondary buyer when there is no dedicated platform engineering team.

## Trigger moment and search intent

The highest intent moment is shortly after an engineering or finance review reveals that the LLM line item has grown faster than product usage. Other triggers include a new feature moving from prototype to production, a model price change, a budget planning cycle, or a request to reduce cloud spend without degrading answer quality.

Likely searches include "reduce OpenAI API cost", "LLM prompt caching savings", "cheaper model for classification", "LLM API cost calculator", and "batch API pricing". At that moment, the user needs a fast estimate, not a sales call or a login wall. Optiq AI therefore shows a result before asking for contact information.

## Positioning and trust

Optiq AI is a transparent first pass for workload cost decisions. It asks for current models, request volume, input and output tokens, task type, quality requirement, repeated prefix share, and batch eligible traffic. It shows current spend, optimization scenarios, and the assumptions behind each lever.

The product must not promise that a cheaper model is equivalent. Task tiers are qualitative placements informed by provider documentation and engineering judgement. Users should evaluate candidate models against their own representative prompts before changing production traffic. Prices are dated snapshots, not live quotes. The 20% committed capacity reduction is an assignment assumption, not a Meterline offer.

## First 100 users in 30 days without paid budget

Use one founder led technical distribution motion rather than spreading effort across unrelated channels.

1. Publish one detailed technical launch post with a reproducible workload example. Show the input token volume, output token volume, provider rates, and how the result changes under caching or batch pricing. Label every assumption.
2. Share the post and tool in relevant technical communities such as Hacker News, r/LocalLLaMA, r/SaaS, and MLOps community spaces, following each community's self promotion rules. Participate in existing discussions first and do not repeat generic link drops.
3. Answer practical questions about token pricing, prompt caching, batch processing, and model selection with worked examples. Link to the calculator only when it genuinely helps answer the question.
4. Personally invite engineers and engineering managers in the founder's professional network to test one workload. Ask for permission to observe how they complete the form and where the result is unclear.
5. Follow up with a short product feedback conversation. Ask whether the input fields match their billing data, which assumptions they distrust, and what evidence they would need before changing a production model.

The 30 day target is 100 completed workload analyses, 20 feedback conversations, 10 reports voluntarily shared, and five qualified conversations for Meterline. These are goals, not achieved results. If the first 20 analyses reveal that users cannot estimate token counts, pause promotion and improve the input experience before seeking more traffic.

## One distribution channel only Meterline can use

Meterline can offer a capacity fit review to a user who voluntarily saves a report showing more than $1,000 in estimated monthly savings. The call to action should explain that the report is an estimate and that committed capacity eligibility, discount depth, and contract terms require a separate review. The calculator itself should remain useful even when a user is not a fit for Meterline.

## Week one success criteria

A useful first week target is 20 completed analyses, five detailed feedback sessions, fewer than 5% avoidable validation failures, and at least three users who can correctly explain the difference between list price savings and the assumed committed capacity discount. These are proposed thresholds. Instrument the funnel before reporting actual performance.

The strongest signal is not raw visits. It is whether an engineer trusts the assumptions enough to use the report in a real cost discussion. If users consistently reject the model tiers or cannot reconcile estimates with billing data, improve evidence and transparency before increasing distribution.
