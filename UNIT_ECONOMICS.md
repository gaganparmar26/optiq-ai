# Unit Economics

## Model and assumptions

Meterline is fictional in this assignment, so the figures below are a planning model, not actual company performance or a validated price list. The example assumes an average converted customer signs a $24,000 annual committed capacity contract. It assumes a 70% gross margin after provider capacity and support costs, giving $16,800 in annual gross profit per customer. Actual contract size, discount depth, and gross margin would need to be confirmed by Meterline.

Optiq AI is a free lead generation tool. Its job is to identify a production workload with a meaningful savings opportunity and help the user understand the assumptions before a sales conversation.

## Acquisition cost assumptions

The first acquisition channel is founder led technical content and community participation, not paid ads. For planning, assume 30 hours of founder time in a month at an internal value of $40 per hour, or $1,200. If that activity produces 100 completed reports, the content and community cost is $12 per completed report. Add an estimated $3 per report for hosting, monitoring, and variable AI intake usage, giving a planning cost of $15 per completed report. This excludes the fixed engineering cost of building the tool.

A second path is direct outreach to engineering leaders. Assume 10 hours of research and personalized outreach at $40 per hour, or $400, producing 20 completed reports. That is $20 in outreach cost per report, or approximately $23 after the same $3 variable service cost. These are estimates to compare channels, not observed CAC.

## Funnel required for positive economics

Assume 10% of completed reports become a qualified call and 20% of qualified calls become paying customers. The combined report to customer conversion is 2%. At $15 per completed report, the expected acquisition cost per customer is $15 divided by 0.02, or $750. Add an assumed $300 of sales time per converted customer, for a total estimated CAC of $1,050.

Against assumed annual gross profit of $16,800, the gross profit to CAC ratio is 16 times in the first year before fixed overhead. Even if the actual contract value or conversion rate is half the assumption, the economics could still be attractive, but the inputs must be validated through real pipeline data.

## Path to $1M ARR in 18 months

At $24,000 ARR per customer, Meterline needs 42 active customers to exceed $1M ARR: 42 multiplied by $24,000 equals $1,008,000. At a 2% report to customer conversion rate, that requires approximately 2,100 qualified completed reports. At a 10% report to call rate, that corresponds to 210 qualified calls, of which 42 become customers at a 20% close rate.

This is not a forecast. It is a reverse funnel showing what must be true: the calculator needs to attract teams with real production spend, the savings analysis must be credible, and Meterline's committed capacity offer must deliver enough value to justify a sales process. The product should not optimize for raw traffic if most reports come from tiny workloads with no buying intent.

## Cost controls

AI intake is the only LLM powered feature. The intake route checks the input length, applies a persistent per-IP rate limit, and reserves a worst-case Gemini request amount in Supabase before it calls the provider. A database row lock enforces a shared $5 daily application budget across concurrent visitors. Actual usage settlement includes prompt, candidate output, and thinking tokens; if usage metadata is missing, the full reservation is charged. If actual cost is greater than the reservation, the reservation remains locked for reconciliation rather than silently releasing budget. These controls only cover calls made through this application's route and key. Hosting, database, email, sales time, and customer support still need production measurements.
