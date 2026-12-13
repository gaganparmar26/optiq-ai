# Unit Economics

## Business model and assumptions

Meterline is fictional in this assignment, so the figures below are planning assumptions, not actual company performance or a validated offer. The model assumes an average converted customer signs a $24,000 annual committed capacity contract. At an assumed 70% gross margin after provider capacity and support costs, annual gross profit is $16,800 per customer.

Optiq AI is a free lead generation asset. It identifies production workloads with meaningful optimization opportunities and helps a qualified engineering buyer decide whether a Meterline conversation is worthwhile. A saved report is not automatically a qualified lead; the team must assess spend, workload fit, technical constraints, and buying authority.

## Acquisition cost assumptions

The primary channel is founder led technical content and community participation. Assume 30 hours in a month at an internal value of $40 per hour, or $1,200. If this produces 100 completed reports, content and community cost is $12 per report. Add an assumed $3 per report for hosting, monitoring, and variable AI intake usage. The planning cost is therefore $15 per completed report.

A second route is personalized outreach to engineering leaders. Assume 10 hours of research and outreach at $40 per hour, or $400, producing 20 completed reports. That is $20 per report, or $23 after the same $3 service allowance. These are estimates, not observed CAC. They exclude fixed engineering cost, taxes, and a full sales team. Track the channels separately rather than blending them into one average.

## Funnel required for positive economics

Assume 10% of completed reports become qualified calls and 20% of those calls become paying customers. The combined report to customer conversion is 2%. At $15 per report, expected acquisition and service cost per customer is $15 divided by 0.02, or $750. Add an assumed $300 of sales time per converted customer, giving planning CAC of $1,050.

Against $16,800 of assumed first year gross profit, the gross profit to CAC ratio is 16 times before fixed overhead. If the report to call rate falls from 10% to 5% while the call close rate remains 20%, total conversion falls to 1% and the report acquisition component rises to $1,500 per customer before sales time.

## Path to $1M ARR in 18 months

At $24,000 ARR per customer, 42 active customers produce $1,008,000 ARR. At a 2% report to customer conversion rate, this requires approximately 2,100 qualified reports. A 10% report to call rate produces 210 calls, and a 20% close rate converts 42 customers.

This is a reverse funnel, not a forecast. It implies roughly 117 qualified reports per month over 18 months before churn or ramp time. The channel must reach teams with real production LLM spend, not only developers experimenting with free tiers. Meterline must also validate that its capacity offer can serve the workload at the assumed margin and contract value.

## Cost controls and decision gates

Gemini is used only for optional intake extraction. The route applies input limits, persistent per IP throttling, and a shared $5 daily spend cap using atomic Neon reservations. This bounds calls through the application, not direct use of the provider key elsewhere. Report creation has a separate five submissions per IP per hour limit. Email and hosting costs still need measurement.

Before scaling, measure cost per completed report, qualified report share, report to call conversion, call to contract conversion, gross margin, sales cycle, and churn. If the real gross profit to CAC ratio falls below 3 times or payback exceeds 12 months, revisit the segment, channel, or offer.