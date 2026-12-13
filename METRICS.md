# Product Metrics

## North Star metric

The North Star metric is **qualified workload reports completed per week**. A qualified report has valid workload fields, a visible cost estimate, and enough spend or optimization context to inform an engineering decision. This is more useful than daily active users because teams review LLM spend occasionally, not every day. It connects product value to lead generation without counting every visitor as success.

Segment the metric by monthly spend band, provider mix, task type, and whether a supported optimization lever exists. Do not count a report as a successful model recommendation if no lower cost candidate meets the selected quality requirement.

## Three input metrics

1. **Analyzer start rate:** landing visitors who begin an analysis divided by eligible landing visitors. This tests the value proposition and CTA.
2. **Valid analysis completion rate:** started analyses that reach a result with required fields divided by analyzer starts. This measures form usability and input clarity.
3. **Qualified follow up rate:** qualified reports voluntarily shared or leading to a Meterline conversation divided by qualified reports. This measures whether the result creates a useful next step.

Segment metrics by acquisition source and spend band. An overall completion rate can hide that the tool only works for technically sophisticated users or small workloads.

## What to instrument first

Track landing view, analyzer start, workload row added or removed, AI intake success or failure, manual fallback, validation error, analysis completed, report save attempted and succeeded, report opened, report link copied, and lead intent selected. Attach a non identifying report ID, pricing catalog version, coarse spend band, and acquisition source.

Do not send email addresses, company names, raw workload descriptions, API keys, or confidential prompts to general analytics. Operational telemetry should separately track Gemini latency, provider errors, schema failures, reserved versus actual spend, Neon query latency, report failures, HTTP 429 rate, and Resend delivery acceptance.

The report endpoint currently allows five submissions per IP per hour. Track aggregate 429 counts, but do not weaken abuse protection merely to improve completion.

## Direction change threshold

After 100 analyzer starts, investigate onboarding if fewer than 30% complete a valid analysis. If users abandon because they do not know token counts, prioritize usage import or a guided estimation flow. After 100 completed analyses, if most workloads are already efficient or show less than $50 in potential monthly savings, shift emphasis toward price change monitoring.

Production product analytics are not instrumented, so no live funnel values are claimed. These are definitions and decision thresholds, not observed results.