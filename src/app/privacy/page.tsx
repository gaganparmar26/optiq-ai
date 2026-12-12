import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
  description: "How Optiq AI handles workload descriptions, reports and contact details.",
};

const sections = [
  {
    title: "1. Information you provide",
    body: "Optiq AI may process workload details you enter, such as AI provider and model names, request volumes, token estimates, task types, quality preferences and optimization settings. If you choose to save a report, we also collect the email address you submit and any optional company name, role and monthly spend range.",
  },
  {
    title: "2. How we use information",
    body: "We use workload information to estimate model costs and optimization opportunities, generate requested AI assisted workload extraction, create reports and operate abuse prevention controls. Contact details are used to save your report and send the report email you requested. A request for a Meterline conversation or price updates is recorded as an expression of interest; it is not a confirmed meeting or an active automatic price monitoring service.",
  },
  {
    title: "3. AI processing and service providers",
    body: "If you use the AI intake feature, the description you submit is sent to Google Gemini through a server side API integration to extract structured workload information. Saved reports and private lead details are stored in a Neon hosted PostgreSQL database. Report emails are sent through Resend. These providers process information to deliver the features you request and are subject to their own terms and privacy practices.",
  },
  {
    title: "4. Public reports and private contact details",
    body: "When you save a report, Optiq AI creates a shareable report page with a unique URL. The public page contains workload and cost analysis information, but is designed not to include your email address, company name or role. Anyone who has the unique report URL may be able to view the public report, so do not include confidential business information in workload descriptions or other fields.",
  },
  {
    title: "5. Browser storage and security",
    body: "Optiq AI uses your browser's local storage to remember workload form entries on the same browser. Server side controls use hashed network identifiers for rate limiting. We use server side API integrations and access separation between public report data and private lead details. No internet service can guarantee absolute security.",
  },
  {
    title: "6. Retention and your choices",
    body: "Workload entries saved in your browser remain there until you clear the relevant browser storage. Saved reports and lead details are retained in the application database; a specific deletion schedule has not been published yet. You can avoid saving a report if you do not want to submit contact details. Do not submit information you are not authorized to share.",
  },
  {
    title: "7. Children and changes",
    body: "Optiq AI is a business productivity tool and is not intended for children. We may update this policy as the service changes. The updated version will be published on this page with a revised date.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white px-5 py-14 text-[#202124] sm:px-8 sm:py-20">
      <article className="mx-auto max-w-[780px]">
        <Link href="/" className="text-sm font-medium text-[#1A73E8] hover:underline">← Back to Optiq AI</Link>
        <p className="mt-12 text-sm font-semibold tracking-wide text-[#188038]">OPTIQ AI</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Privacy Policy</h1>
        <p className="mt-4 text-sm text-[#5F6368]">Last updated: December 13, 2026</p>
        <p className="mt-8 text-base leading-8 text-[#5F6368]">This policy explains what information Optiq AI processes when you use the workload analyzer, AI intake and report sharing features.</p>
        <div className="mt-10 space-y-9">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-[#202124]">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#5F6368]">{section.body}</p>
            </section>
          ))}
        </div>
        <p className="mt-12 border-t border-[#DADCE0] pt-6 text-xs leading-6 text-[#5F6368]">This page describes the current product behavior in plain language and is not a substitute for advice from a qualified privacy professional.</p>
      </article>
    </main>
  );
}
