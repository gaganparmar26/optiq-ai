# Unit Economics

## Business model and assumptions

Meterline is fictional in this assignment, so every commercial figure below is a planning assumption rather than actual company performance or a validated offer. The model assumes an average converted customer signs a $24,000 annual committed capacity contract. At an assumed 70% gross margin after provider capacity and support costs, annual gross profit is $16,800 per customer.

Optiq AI is a free lead generation asset. Its job is to identify production workloads with a meaningful optimization opportunity, explain the assumptions, and help a qualified engineering buyer decide whether a Meterline conversation is worth having. A saved report is not automatically a qualified lead: the team must consider monthly spend, workload fit, technical constraints, and buying authority.

## Acquisition cost assumptions

The primary channel is founder led technical content and community participation. Assume 30 hours of work in one month at an internal cost of $40 per hour. That is $1,200. If the activity produces 100 completed reports, content and community acquisition cost is $12 per report. Add an assumed $3 per report for hosting, monitoring, and variable AI intake usage. The resulting planning cost is $15 per completed report.

A second route is personalized outreach to engineering leaders. Assume 10 hours of research and outreach at $40 per hour, or $400, producing 20 completed reports. That is $20 in outreach cost per report. Adding the same $3 service allowance gives an estimated $23 per report.

These estimates exclude the fixed engineering cost of building the product, taxes, payment costs, and the cost of a full sales team. They are comparison assumptions, not measured CAC. The two acquisition paths should be tracked separately rather than blended into one misleading average.

## Funnel required for positive economics

For the primary channel, assume 10% of completed reports become qualified calls and 20% of those calls become paying customers. The combined report to customer conversion is 2%. At $15 per completed report, the expected marketing and service cost per customer is $15 divided by 0.02, or $750. Add an assumed $300 of sales time per converted customer, giving a total planning CAC of $1,050.

Against $16,800 of assumed first year gross profit, the gross profit to CAC ratio is 16 times before fixed overhead. This attractive result depends heavily on the assumed contract size, margin, and conversion rates. If the call conversion or close rate falls, CAC rises quickly. For example, halving the report to call rate from 10% to 5% while keeping the call close rate at 20% reduces total conversion to 1%; the report acquisition component becomes $1,500 per customer before sales time.

## Path to $1M ARR in 18 months

At $24,000 ARR per customer, Meterline needs 42 active customers to reach $1,008,000 ARR. At a 2% report to customer conversion rate, that requires approximately 2,100 qualified completed reports. With a 10% report to call rate, that produces 210 calls; a 20% close rate converts 42 customers.

This reverse funnel is a demanding operating target, not a forecast. It implies roughly 117 qualified reports per month over 18 months, before allowing for churn or a ramp period. The acquisition channel must consistently reach teams with real production LLM spend, not just developers experimenting with free tiers. Meterline must also prove that its committed capacity product can serve the workload at the assumed margin and contract value.

## Cost controls and decision gates

Gemini is used only for optional intake extraction. The route applies input limits, persistent per IP throttling, and a shared $5 daily spend cap using atomic Neon reservations. This bounds the application's AI intake exposure, but it does not cover direct provider usage outside the application. Report creation has its own five per IP per hour limit. Email and hosting costs still need production measurement.

Before scaling acquisition, validate the model with actual funnel data: cost per completed report, qualified report share, report to call conversion, call to contract conversion, gross margin, sales cycle, and churn. If the real gross profit to CAC ratio falls below 3 times or payback exceeds 12 months, revisit the target segment, channel, or offer before spending more.
