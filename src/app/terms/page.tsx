import Link from "next/link";

export const metadata = {
  title: "Terms & Conditions",
  description: "Terms for using the Optiq AI LLM cost analysis service.",
};

const sections = [
  {
    title: "1. Using Optiq AI",
    body: "Optiq AI provides a free tool to estimate LLM workload costs and explore possible optimization strategies. You may use the service without creating an account. You are responsible for the accuracy of the workload information you enter and for ensuring you are permitted to submit it.",
  },
  {
    title: "2. Estimates are informational",
    body: "Cost calculations, model recommendations, savings projections and AI extracted workload details are estimates for planning purposes only. Results depend on the information you provide, the pricing catalog and assumptions shown by the product. Provider prices, model behavior, discounts, taxes, infrastructure charges and actual usage can change. Verify current prices and test recommendations against your own quality, latency, reliability and compliance requirements before making production changes.",
  },
  {
    title: "3. No guarantee or professional advice",
    body: "Optiq AI does not guarantee a particular level of savings, model quality, uptime or business outcome. The service is not financial, legal, security or procurement advice. You remain responsible for model selection, vendor contracts, production deployments and the consequences of changes made using the analysis.",
  },
  {
    title: "4. Reports and submissions",
    body: "If you request a saved report, a shareable report URL is created and may be viewed by anyone who obtains that unique URL. Do not include trade secrets, credentials, personal data or confidential material in workload descriptions. Your email and optional company details are stored separately from the public report page. Email delivery depends on third party services and may occasionally fail.",
  },
  {
    title: "5. Acceptable use",
    body: "You must not use Optiq AI unlawfully, attempt to disrupt or overload the service, probe systems without authorization, bypass rate limits, submit malicious content, or use the service to infringe another person's rights. We may restrict access where reasonably necessary to protect the service and its users.",
  },
  {
    title: "6. Third party services",
    body: "Features may rely on third party services including Google Gemini, Neon and Resend. Those services are governed by their own terms and policies. Optiq AI is not responsible for independent outages, changes or actions by third party providers.",
  },
  {
    title: "7. Availability and changes",
    body: "We may modify, suspend or discontinue features as the product develops. The service is provided on an as available basis, to the extent permitted by applicable law. Nothing in these terms excludes rights or remedies that cannot legally be excluded.",
  },
  {
    title: "8. Changes to these terms",
    body: "Updated terms will be published on this page with a revised date. By continuing to use Optiq AI after an update takes effect, you agree to the updated terms to the extent permitted by applicable law.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white px-5 py-14 text-[#202124] sm:px-8 sm:py-20">
      <article className="mx-auto max-w-[780px]">
        <Link href="/" className="text-sm font-medium text-[#1A73E8] hover:underline">← Back to Optiq AI</Link>
        <p className="mt-12 text-sm font-semibold tracking-wide text-[#188038]">OPTIQ AI</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Terms &amp; Conditions</h1>
        <p className="mt-4 text-sm text-[#5F6368]">Last updated: December 13, 2026</p>
        <p className="mt-8 text-base leading-8 text-[#5F6368]">These terms apply when you access or use Optiq AI. Please read them before using the service.</p>
        <div className="mt-10 space-y-9">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-[#202124]">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#5F6368]">{section.body}</p>
            </section>
          ))}
        </div>
        <p className="mt-12 border-t border-[#DADCE0] pt-6 text-xs leading-6 text-[#5F6368]">These terms are a plain language product draft and should be reviewed by a qualified legal professional for your jurisdiction before relying on them as final legal terms.</p>
      </article>
    </main>
  );
}
