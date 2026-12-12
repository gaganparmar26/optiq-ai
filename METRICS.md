# Product Metrics

## North Star metric

The North Star metric is **qualified workload reports completed per week**. A qualified report is an analysis with all required workload fields present, a visible cost estimate, and enough spend or optimization context to be useful to an engineering decision maker. This metric is more appropriate than daily active users because most teams review LLM spend occasionally, not every day. It also connects product value to Meterline's lead generation goal without counting every visitor as success.

The metric should be segmented by estimated current monthly spend, task type, provider mix, and whether the user found a supported optimization lever. Reports without a lower cost candidate that meets the selected quality tier should not be counted as a successful model recommendation.

## Three input metrics

1. **Analyzer start rate:** percentage of landing page visitors who begin a workload analysis. This indicates whether the value proposition and primary CTA are clear.
2. **Analysis completion rate:** percentage of started analyses that complete with valid request counts, token counts, task, quality requirement, repeated prefix share, and batch share. This measures form usability and the clarity of the required inputs.
3. **Qualified follow up rate:** percentage of completed reports that are voluntarily shared or lead to a Meterline conversation. Report sharing and lead capture are implemented behind the Supabase configuration. The rate should only be reported after product analytics are connected; the database lead record by itself is not a full funnel measurement.

## What to instrument first

Instrument page view, analyzer start, workload row added or removed, AI intake success or failure, manual fallback use, validation error, analysis completed, current spend band, savings band, pricing catalog version, report created, report opened, report link copied, and lead intent. Keep email and company details out of general analytics events. Do not log raw workload descriptions or personal email addresses in general analytics events. Use a report ID and coarse spend bands for analysis.

Operational reliability metrics should include AI provider response latency, timeout and schema failure rates, pricing lookup misses, cost calculation errors, and daily reserved LLM spend. These are necessary to maintain user trust and enforce budget controls.

## Direction change threshold

After at least 100 completed analyses, investigate a change in onboarding if fewer than 30% of analyzer starts complete a valid analysis. If users repeatedly abandon because they do not know their token counts, prioritize usage import or a better estimation guide. If most completed workloads are already efficient or below $50 in potential savings, shift the value proposition toward price change monitoring rather than stronger sales messaging.

No production analytics are currently instrumented, so no live metric values are claimed.
