# Landing Page Copy

## Hero

**Headline:** Make Every AI Token Count.

**Subheadline:** Understand your LLM spend and explore cost saving options using your real workload and transparent pricing assumptions.

**Primary CTA:** Analyze Your AI Costs

## Supporting copy

### Know what your workload costs
Enter your current models, request volume, and average input and output tokens to estimate monthly API spend.

### Find opportunities without guesswork
Explore supported pricing levers such as prompt caching and batch processing. Model recommendations appear only when relevant benchmark evidence is available.

### See the assumptions
Review the catalog source, checked date, and discount assumptions behind each estimate. Your cost result is an estimate, not a provider invoice.

## Social proof

**Mocked example block for layout testing only. Not a real customer testimonial or measured result.**

"Example team: 40,000 monthly chat requests. Sample workload data used to demonstrate the report layout."

Do not publish customer logos, testimonials, savings claims, or user counts until they are backed by permission and real evidence.

## How it works

1. Describe your workload or enter it manually.
2. Review and correct extracted fields.
3. Calculate current cost and supported optimization estimates.
4. Review the assumptions and decide whether to share the report.

## Frequently asked questions

### Is my data stored?

Currently, workload rows are saved in the visitor's browser using local storage. They are not saved to a server database, and public shareable reports are not implemented yet. Do not enter confidential prompts, credentials, or personal data.

### How accurate is this?

The result is an estimate based on the workload values entered and the dated pricing catalog. It may differ from an actual invoice because provider tiers, cache behavior, context length, taxes, region, currency, and usage patterns can affect billed cost. The app must show assumptions and sources rather than promise exact savings.

### Does Optiq AI send my workload to an AI model?

Only when the visitor chooses AI intake and submits a plain English description. That description is sent from the server to the configured Gemini API for structured extraction. Manual entry does not require an LLM call. Cost calculations are deterministic code.

### Does it automatically switch my production model?

No. Optiq AI is an analysis tool, not a live routing gateway. It does not change a production application or provider configuration.

### Are all savings guaranteed?

No. Caching and batch savings depend on provider eligibility and actual usage patterns. The 20% committed capacity reduction is an assignment assumption, not a binding Meterline offer. Model downgrade and routing savings are not included in the current cost calculation until defensible benchmark data and deterministic logic are implemented.
