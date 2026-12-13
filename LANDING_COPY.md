# Landing Page Copy

## Hero

**Headline:** Make Every AI Token Count.

**Subheadline:** See what your LLM workload costs and find practical savings with transparent model and pricing comparisons.

**Primary CTA:** Analyze Your AI Costs

## Supporting sections

### Understand your current spend

Add the models you use, monthly request volume, and average input and output tokens. Optiq AI estimates your current monthly cost using a dated provider pricing catalog.

### Find savings opportunities

Compare eligible model alternatives and explore prompt caching, batch processing, routing, and committed capacity scenarios. Each recommendation includes its quality tier, reason, and trade off. Validate candidate models against your own evaluation set before changing production traffic.

### See the assumptions behind the number

Review the pricing source, checked date, and scenario assumptions behind the estimate. Optiq AI is a planning tool, not a provider invoice or a guarantee of savings.

## Social proof

**Mocked example block for layout testing only. This is not a real customer testimonial or measured result.**

"Example workload: 40,000 monthly support requests. Sample values are used only to demonstrate the report layout."

Do not publish customer logos, testimonials, savings claims, customer counts, or performance claims until they are supported by real evidence and permission.

## How it works

1. Describe your workload or enter the details manually.
2. Review and correct any fields extracted from plain English.
3. Calculate current spend and supported optimization scenarios.
4. Review assumptions, then optionally save and share the report.

## Frequently asked questions

### Is my data stored?

Workload form state is saved in the visitor's browser using local storage. When a visitor saves a report, the workload and cost summary are stored in the configured Neon PostgreSQL database. Email, company, role, spend band, and lead intent are stored in a separate private lead record and are not included in the public report payload. Anyone with the unique report URL can view the workload and cost summary. Do not include confidential prompts, credentials, or personal data.

### How accurate is this?

The result is an estimate based on the workload values entered and the dated pricing catalog. Actual invoices can differ because provider tiers, cache behavior, context length, region, currency, taxes, modality, and usage patterns affect billing. Model quality tiers are qualitative placements, not measured proof of equivalent outputs. Review the assumptions and validate model changes with your own evaluation set.

### Does Optiq AI send my workload to an AI model?

Only when the visitor chooses AI intake and submits a plain English description. That description is sent from the server to the configured Gemini API for structured extraction. Manual entry does not require an LLM call. Cost calculations and model recommendations are deterministic application code.

### Does it automatically switch my production model?

No. Optiq AI is an analysis tool, not a live routing gateway. It does not inspect live requests or change a production application or provider configuration.

### Are all savings guaranteed?

No. Caching and batch savings depend on provider eligibility and actual usage. The 20% committed capacity reduction is an assignment assumption, not a binding Meterline offer. Routing assumes that 20% of requests are simple enough for a smaller model; the application does not inspect live request difficulty. Model tiers are qualitative and should be tested against your own workload before making a production change.

## Trust note

The manual calculator remains available when AI intake or email delivery is unavailable. Saving a report and sending its email are separate operations: a saved public report link can still be returned when the email provider rejects delivery.
