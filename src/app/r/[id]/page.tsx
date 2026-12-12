import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatUsd, getAppBaseUrl, getPublicReport } from "@/lib/public-reports";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReport(id).catch(() => null);

  if (!report) {
    return {
      title: "Report not found | Optiq AI",
      robots: { index: false, follow: false },
    };
  }

  const savings = formatUsd(report.totals.monthlySavings);
  const title = "AI cost report: " + savings + " estimated monthly savings";
  const description =
    "A shareable Optiq AI workload report showing current spend, optimized spend, savings, and the pricing assumptions used.";

  const baseUrl = getAppBaseUrl();
  const reportUrl = baseUrl + "/r/" + id;
  const imageUrl = baseUrl + "/api/og/" + id;

  return {
    title,
    description,
    alternates: { canonical: reportUrl },
    openGraph: {
      type: "website",
      url: reportUrl,
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: "Optiq AI cost report" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

const leverLabels: Record<string, string> = {
  modelDowngrade: "Model downgrade",
  promptCaching: "Prompt caching",
  batchProcessing: "Batch processing",
  modelRouting: "Routing",
  committedCapacity: "Committed capacity",
};

export default async function PublicReportPage({ params }: PageProps) {
  const { id } = await params;
  const report = await getPublicReport(id).catch(() => null);

  if (!report) notFound();

  const levers = Object.entries(report.savingsBreakdown).map(([key, value]) => ({
    key,
    label: leverLabels[key] || key,
    value,
  }));
  const totalLeverSavings = levers.reduce((sum, item) => sum + item.value, 0);
  const formatPercent = (value: number) =>
    totalLeverSavings > 0
      ? Math.max(0, Math.min(100, (value / totalLeverSavings) * 100))
      : 0;

  return (
    <main className="min-h-screen bg-[#F7F8FA] text-[#242A35]">
      <header className="border-b border-[#E6E1D9] bg-white">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#242A35] text-sm text-white">O</span>
            Optiq AI
          </Link>
          <Link href="/analyze" className="rounded-full bg-[#242A35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A414D]">
            Analyze your workload
          </Link>
        </nav>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C17A50]">
            SHAREABLE COST REPORT
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your AI workload cost report
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#777B83]">
            A public summary of workload volumes, model choices, estimated costs, and optimization assumptions. Contact details are kept private.
          </p>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#E6E1D9] bg-white p-5">
            <p className="text-xs text-[#777B83]">Current monthly spend</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{formatUsd(report.totals.currentMonthlyCost)}</p>
          </div>
          <div className="border border-[#E6E1D9] bg-white p-5">
            <p className="text-xs text-[#777B83]">Optimized monthly spend</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{formatUsd(report.totals.optimizedMonthlyCost)}</p>
          </div>
          <div className="border border-[#E6E1D9] bg-white p-5">
            <p className="text-xs text-[#777B83]">Estimated monthly savings</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[#C17A50]">{formatUsd(report.totals.monthlySavings)}</p>
          </div>
          <div className="border border-[#E6E1D9] bg-white p-5">
            <p className="text-xs text-[#777B83]">Estimated annual savings</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{formatUsd(report.totals.annualSavings)}</p>
          </div>
        </section>

        {report.totals.monthlySavings > 1000 && (
          <section className="mt-5 border border-[#D9C7B6] bg-[#FCF8F4] p-5 sm:p-6">
            <p className="text-sm font-semibold">Large savings opportunity</p>
            <p className="mt-2 text-sm leading-6 text-[#62666E]">
              This workload shows more than $1,000 in estimated monthly savings. Meterline can review whether committed capacity is a fit. The 20% commitment reduction in this report is an assignment assumption, not a binding offer.
            </p>
          </section>
        )}

        {report.totals.monthlySavings < 50 && (
          <section className="mt-5 border border-[#E6E1D9] bg-white p-5">
            <p className="text-sm font-semibold">This stack already looks efficient</p>
            <p className="mt-2 text-sm leading-6 text-[#777B83]">
              Estimated savings are below $50 per month. This report does not invent a larger opportunity. The owner can use the price change alert option when saving their report.
            </p>
          </section>
        )}

        <section className="mt-8 border border-[#E6E1D9] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Savings contribution</h2>
          <p className="mt-1 text-xs leading-5 text-[#92949A]">
            Each lever is calculated once. Full model downgrade and routing are alternative strategies.
          </p>
          <div className="mt-5 space-y-4">
            {levers.map((lever) => (
              <div key={lever.key}>
                <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#62666E]">{lever.label}</span>
                  <span className="font-semibold tabular-nums">{formatUsd(lever.value)}</span>
                </div>
                <div className="h-2 overflow-hidden bg-[#F0EEE9]">
                  <div className="h-full bg-[#C17A50]" style={{ width: formatPercent(lever.value) + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 border border-[#E6E1D9] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Workload breakdown</h2>
          <div className="mt-5 space-y-6">
            {report.lines.map((line) => (
              <article key={line.id} className="border-t border-[#E6E1D9] pt-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{line.provider} · {line.model}</h3>
                    <p className="mt-1 text-xs text-[#777B83]">
                      {line.task} · {line.quality.replace("_", " ")}
                    </p>
                  </div>
                  <p className="text-lg font-semibold tabular-nums text-[#C17A50]">
                    {formatUsd(line.monthlySavings)} saved / month
                  </p>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="bg-[#F7F8FA] p-3">
                    <p className="text-xs text-[#777B83]">Requests / month</p>
                    <p className="mt-1 font-semibold tabular-nums">{line.requests.toLocaleString("en-US")}</p>
                  </div>
                  <div className="bg-[#F7F8FA] p-3">
                    <p className="text-xs text-[#777B83]">Input tokens / request</p>
                    <p className="mt-1 font-semibold tabular-nums">{line.inputTokens.toLocaleString("en-US")}</p>
                  </div>
                  <div className="bg-[#F7F8FA] p-3">
                    <p className="text-xs text-[#777B83]">Output tokens / request</p>
                    <p className="mt-1 font-semibold tabular-nums">{line.outputTokens.toLocaleString("en-US")}</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[#777B83]">Current cost</p>
                    <p className="mt-1 font-semibold">{formatUsd(line.currentMonthlyCost)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#777B83]">Optimized cost</p>
                    <p className="mt-1 font-semibold">{formatUsd(line.optimizedMonthlyCost)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#777B83]">Annual savings</p>
                    <p className="mt-1 font-semibold">{formatUsd(line.annualSavings)}</p>
                  </div>
                </div>

                {line.selectedOptimization && (
                  <div className="mt-4 border-l-2 border-[#C17A50] bg-[#F7F8FA] p-3">
                    <p className="text-sm font-semibold">
                      {line.selectedOptimization.type === "downgrade" ? "Suggested downgrade" : "Routing scenario"}: {line.selectedOptimization.provider} · {line.selectedOptimization.model} ({line.selectedOptimization.qualityTier})
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#777B83]">
                      {line.selectedOptimization.reason}
                    </p>
                  </div>
                )}

                {line.recommendations.length > 0 && (
                  <div className="mt-5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-[#777B83]">Other lower cost options</h4>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="border-b border-[#E6E1D9] text-xs text-[#777B83]">
                          <tr>
                            <th className="py-2 pr-3 font-medium">Model</th>
                            <th className="py-2 pr-3 font-medium">Quality tier</th>
                            <th className="py-2 pr-3 text-right font-medium">Monthly cost</th>
                            <th className="py-2 font-medium">Trade off</th>
                          </tr>
                        </thead>
                        <tbody>
                          {line.recommendations.map((option) => (
                            <tr key={option.provider + option.model} className="border-b border-[#F0EEE9]">
                              <td className="py-3 pr-3 font-medium">{option.provider} · {option.model}</td>
                              <td className="py-3 pr-3 capitalize">{option.qualityTier}</td>
                              <td className="py-3 pr-3 text-right tabular-nums">{formatUsd(option.monthlyCost)}</td>
                              <td className="py-3 text-xs leading-5 text-[#777B83]">{option.tradeoff}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 border border-[#E6E1D9] bg-white p-5 sm:p-7">
          <h2 className="text-base font-semibold">Assumptions and sources</h2>
          <p className="mt-2 text-sm leading-6 text-[#777B83]">
            Prices checked: {report.assumptions.pricesCheckedOn}. The estimate assumes {report.assumptions.routingEasyRequestSharePct}% of requests can be routed to a lower cost model when the selected strategy supports it, a {report.assumptions.committedCapacityDiscountPct}% committed capacity discount, and a {report.assumptions.cacheWriteFrequencyPct}% prompt cache write share. The committed capacity discount is an assignment assumption, not a Meterline quote.
          </p>
          <p className="mt-3 text-xs text-[#92949A]">
            This public report contains workload volumes, models and estimated costs only. Email and company details are stored privately and are not part of this URL.
          </p>
          <p className="mt-3 text-xs text-[#92949A]">
            Report created {new Date(report.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC.
          </p>
        </section>

        <footer className="py-10 text-center text-xs text-[#92949A]">
          Created with <Link href="/" className="font-semibold text-[#242A35] hover:text-[#C17A50]">Optiq AI</Link>
        </footer>
      </div>
    </main>
  );
}
