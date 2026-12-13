# Landing Page Copy

## Hero

**Headline:** Understand Your AI Spend, Find Better Models, and Save More.

**Subheadline:** Compare real workloads against dated provider pricing, understand each optimization assumption, and identify practical ways to lower recurring API costs without unnecessarily reducing output quality.

**Primary CTA:** Analyze Your AI Costs

## Supporting copy

### Know what your workload costs
Enter your current models, request volume, and average input and output tokens to estimate monthly API spend.

### Find opportunities without guesswork
Explore supported pricing levers such as prompt caching and batch processing. Model alternatives include a task tier, a reason, and a trade off based on provider documentation. Check them against your own evaluation set before changing production traffic.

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

Workload rows are saved in the visitor's browser using local storage. When a visitor saves a report, the workload and cost summary are stored in the configured Neon database. Email, company, role, and spend band are stored in a separate private lead record and are not included in the public report payload. Anyone with the unique report URL can view the model names, workload volumes, and savings summary, so do not include confidential prompts, credentials, or personal data.

### How accurate is this?

The result is an estimate based on the workload values entered and the dated pricing catalog. It may differ from an actual invoice because provider tiers, cache behavior, context length, taxes, region, currency, and usage patterns can affect billed cost. The app must show assumptions and sources rather than promise exact savings.

### Does Optiq AI send my workload to an AI model?

Only when the visitor chooses AI intake and submits a plain English description. That description is sent from the server to the configured Gemini API for structured extraction. Manual entry does not require an LLM call. Cost calculations are deterministic code.

### Does it automatically switch my production model?

No. Optiq AI is an analysis tool, not a live routing gateway. It does not change a production application or provider configuration.

### Are all savings guaranteed?

No. Caching and batch savings depend on provider eligibility and actual usage. The 20% committed capacity reduction is an assignment assumption, not a binding Meterline offer. Routing assumes that 20% of requests are simple enough for a smaller model; the app does not inspect live request difficulty. Model tiers are qualitative provider-documentation placements, not measured equivalence. Run your own evaluation before switching models.
