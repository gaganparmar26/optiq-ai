# Product Metrics

## North Star metric

The North Star metric is **qualified workload reports completed per week**. A qualified report is an analysis with valid required workload fields, a visible cost estimate, and enough spend or optimization context to inform an engineering decision. This is more useful than daily active users because most teams review LLM spend occasionally rather than every day. It connects product value to Meterline's lead generation goal without treating every visitor as a successful outcome.

Segment this metric by estimated monthly spend band, provider mix, task type, and whether a supported optimization lever exists. A report should not count as a qualified model recommendation when no lower cost candidate meets the visitor's selected quality requirement.

## Three input metrics

1. **Analyzer start rate:** landing page visitors who begin a workload analysis divided by eligible landing page visitors. This tests whether the promise and primary CTA are clear.
2. **Valid analysis completion rate:** started analyses that reach a result with all required workload fields divided by analyzer starts. This measures form usability and whether users understand token and traffic inputs.
3. **Qualified follow up rate:** qualified reports that are voluntarily shared or lead to a Meterline conversation divided by qualified reports. This measures whether the result is useful enough to create a next step, not merely whether an email was captured.

Report these metrics by acquisition source and spend band. A high overall completion rate can hide a product that only works for technically sophisticated users or small workloads.

## What to instrument first

Instrument landing view, analyzer start, workload row added or removed, AI intake success or failure, manual fallback, validation error, analysis completed, report save attempted, report save succeeded, report opened, report link copied, and lead intent selected. Attach a non identifying report ID, pricing catalog version, coarse spend band, and acquisition source.

Do not send email addresses, company names, raw workload descriptions, API keys, or confidential prompts to general analytics. Keep operational telemetry separate from product analytics. Operational metrics should include Gemini latency, provider error rate, schema failure rate, reserved versus actual daily spend, Neon query latency, report creation failures, HTTP 429 rate, and Resend delivery acceptance.

The report route currently limits a client IP to five submissions per hour. Track aggregate 429 counts and the ratio of blocked requests, but do not weaken abuse protection simply to improve the completion metric.

## Direction change threshold

After at least 100 analyzer starts, investigate onboarding if fewer than 30% complete a valid analysis. If users repeatedly abandon because they do not know token counts, prioritize a usage import or a guided estimation workflow. After 100 completed analyses, if most workloads are already efficient or show less than $50 in potential monthly savings, shift emphasis toward price change monitoring rather than stronger sales messaging.

No production product analytics are currently instrumented, so there are no live funnel values to report. These are measurement definitions and decision thresholds, not claims about observed user behavior.
