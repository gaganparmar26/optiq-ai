"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BrandLogo from "@/components/brand-logo";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import {
  calculateCatalogWorkloadCost,
  type CostWorkload,
} from "@/lib/cost-engine";
import { recommendModels } from "@/lib/recommendation-engine";
import {
  BENCHMARK_MODEL_PRICING,
  PRICING_CATALOG,
} from "@/lib/pricing-catalog";

type Workload = {
  id: number;
  provider: string;
  model: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: string;
  quality: string;
  repeatedPrefix: string;
  batchShare: string;
};

type ExtractedWorkload = {
  provider: string | null;
  model: string | null;
  requests: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  task: string | null;
  quality: string | null;
  repeatedPrefix: number | null;
  batchShare: number | null;
  inferredFields: string[];
};

type ResultRow = {
  id: number;
  provider: string;
  model: string;
  result: NonNullable<ReturnType<typeof calculateCatalogWorkloadCost>>;
  recommendations: ReturnType<typeof recommendModels>;
};

const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together AI",
];

const catalogEntries = [...PRICING_CATALOG, ...BENCHMARK_MODEL_PRICING];

const modelOptions: Record<string, string[]> = Object.fromEntries(
  providers.map((provider) => {
    const catalogProvider = provider === "Google Gemini" ? "Google" : provider;
    const models = catalogEntries
      .filter((entry) => entry.provider === catalogProvider && !entry.deprecated)
      .map((entry) => entry.model);
    return [provider, [...new Set(models)]];
  })
);

function createWorkload(id: number): Workload {
  return {
    id,
    provider: "OpenAI",
    model: "",
    requests: "",
    inputTokens: "",
    outputTokens: "",
    task: "chat",
    quality: "good_enough",
    repeatedPrefix: "0",
    batchShare: "0",
  };
}

function money(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export default function AnalyzePage() {
  const [workloads, setWorkloads] = useState<Workload[]>([createWorkload(1)]);
  const [loaded, setLoaded] = useState(false);
  const [aiDescription, setAiDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [analysisError, setAnalysisError] = useState("");
  const [inferredFields, setInferredFields] = useState<
    Array<{ id: number; fields: string[] }> | null
  >(null);
  const [results, setResults] = useState<ResultRow[] | null>(null);
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadRole, setLeadRole] = useState("");
  const [leadSpendBand, setLeadSpendBand] = useState("not_sure");
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [savedReportUrl, setSavedReportUrl] = useState("");
  const [reportEmailStatus, setReportEmailStatus] = useState<
    "accepted" | "not_configured" | "rejected" | "unavailable" | null
  >(null);
  const [reportEmailMessage, setReportEmailMessage] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem("optiq-workloads");
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setWorkloads(parsed as Workload[]);
          }
        }
      } catch {
        localStorage.removeItem("optiq-workloads");
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("optiq-workloads", JSON.stringify(workloads));
    }
  }, [workloads, loaded]);

  function updateWorkload(
    id: number,
    field: keyof Workload,
    value: string
  ) {
    setResults(null);
    setSavedReportUrl("");
    setLeadError("");
    setInferredFields((current) =>
      current?.map((item) =>
        item.id === id
          ? { ...item, fields: item.fields.filter((name) => name !== field) }
          : item
      ) ?? null
    );
    setWorkloads((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  }

  function inferredBadge(id: number, field: keyof Workload) {
    const wasInferred = inferredFields?.some(
      (item) => item.id === id && item.fields.includes(field)
    );

    return wasInferred ? (
      <span className="rounded-full bg-[#F7EEE7] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#1A73E8]">
        AI inferred
      </span>
    ) : null;
  }

  async function saveReport(monthlySavings: number) {
    setLeadError("");
    setSavedReportUrl("");
    setReportEmailStatus(null);
    setReportEmailMessage("");

    if (!leadEmail.trim()) {
      setLeadError("Enter your email address to save the report.");
      return;
    }

    const reportWorkloads = workloads.map((item) => ({
      provider: item.provider === "Google Gemini" ? "Google" : item.provider,
      model: item.model.trim(),
      requests: Number(item.requests),
      inputTokens: Number(item.inputTokens),
      outputTokens: Number(item.outputTokens),
      task: item.task,
      quality: item.quality,
      repeatedPrefix: Number(item.repeatedPrefix),
      batchShare: Number(item.batchShare),
    }));

    const intent =
      monthlySavings > 1000
        ? "meterline_call"
        : monthlySavings < 50
          ? "price_alert"
          : "report";

    setLeadLoading(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workloads: reportWorkloads,
          lead: {
            email: leadEmail.trim(),
            companyName: leadCompany.trim(),
            role: leadRole.trim(),
            monthlySpendBand: leadSpendBand,
            intent,
          },
        }),
      });

      const data: {
        success?: boolean;
        error?: string;
        reportUrl?: string;
        emailSent?: boolean;
        emailStatus?: "accepted" | "not_configured" | "rejected" | "unavailable";
        emailMessage?: string;
        message?: string;
      } = await response.json();

      if (!response.ok || !data.success || !data.reportUrl) {
        throw new Error(data.error || "The report could not be saved.");
      }

      setSavedReportUrl(data.reportUrl);
      setReportEmailStatus(data.emailStatus || "unavailable");
      setReportEmailMessage(data.emailMessage || "");
    } catch (error) {
      setLeadError(
        error instanceof Error ? error.message : "The report could not be saved."
      );
    } finally {
      setLeadLoading(false);
    }
  }

  async function copyReportLink() {
    if (!savedReportUrl) return;

    try {
      await navigator.clipboard.writeText(savedReportUrl);
    } catch {
      setLeadError("Copy was blocked by the browser. Select the report link and copy it manually.");
    }
  }

  function addWorkload() {
    setResults(null);
    setSavedReportUrl("");
    setLeadError("");
    setWorkloads((current) => [
      ...current,
      createWorkload(Math.max(0, ...current.map((item) => item.id)) + 1),
    ]);
  }

  function removeWorkload(id: number) {
    setResults(null);
    setSavedReportUrl("");
    setLeadError("");
    setWorkloads((current) => current.filter((item) => item.id !== id));
    setInferredFields((current) =>
      current?.filter((item) => item.id !== id) ?? null
    );
  }

  async function extractWithAI() {
    setAiError("");
    setInferredFields(null);

    if (!aiDescription.trim()) {
      setAiError("Describe your AI workload first.");
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: aiDescription.trim() }),
      });

      const data: {
        success?: boolean;
        error?: string;
        workloads?: ExtractedWorkload[];
      } = await response.json();

      if (!response.ok || !data.success || !Array.isArray(data.workloads)) {
        throw new Error(data.error || "AI extraction failed. Use the manual form.");
      }

      const firstId =
        Math.max(0, ...workloads.map((item) => item.id)) + 1;

      const extracted: Workload[] = data.workloads.map((item, index) => ({
        id: firstId + index,
        provider:
          item.provider === "Google"
            ? "Google Gemini"
            : item.provider || "",
        model: item.model || "",
        requests: item.requests === null ? "" : String(item.requests),
        inputTokens: item.inputTokens === null ? "" : String(item.inputTokens),
        outputTokens: item.outputTokens === null ? "" : String(item.outputTokens),
        task: item.task || "",
        quality: item.quality || "",
        repeatedPrefix:
          item.repeatedPrefix === null ? "" : String(item.repeatedPrefix),
        batchShare: item.batchShare === null ? "" : String(item.batchShare),
      }));

      setWorkloads((current) => {
        const initialIsEmpty =
          current.length === 1 &&
          !current[0].model &&
          !current[0].requests &&
          !current[0].inputTokens &&
          !current[0].outputTokens;

        return initialIsEmpty ? extracted : [...current, ...extracted];
      });

      setInferredFields(
        extracted.map((item, index) => ({
          id: item.id,
          fields: data.workloads?.[index]?.inferredFields || [],
        }))
      );
      setResults(null);
      setAnalysisError("");
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "AI extraction failed. Manual entry is still available."
      );
    } finally {
      setAiLoading(false);
    }
  }

  function calculateCosts() {
    setAnalysisError("");
    setResults(null);

    const calculated: ResultRow[] = [];

    for (const item of workloads) {
      if (
        !item.provider ||
        !item.model.trim() ||
        item.requests === "" ||
        item.inputTokens === "" ||
        item.outputTokens === "" ||
        !item.task ||
        !item.quality ||
        item.repeatedPrefix === "" ||
        item.batchShare === ""
      ) {
        setAnalysisError(
          "Complete every workload field. For missing AI values, choose the correct value or enter 0 for percentages."
        );
        return;
      }

      const workload: CostWorkload = {
        id: item.id,
        provider: item.provider === "Google Gemini" ? "Google" : item.provider,
        model: item.model.trim(),
        requests: Number(item.requests),
        inputTokens: Number(item.inputTokens),
        outputTokens: Number(item.outputTokens),
        task: item.task as CostWorkload["task"],
        quality: item.quality as CostWorkload["quality"],
        repeatedPrefix: Number(item.repeatedPrefix),
        batchShare: Number(item.batchShare),
      };

      const numericValues = [
        workload.requests,
        workload.inputTokens,
        workload.outputTokens,
        workload.repeatedPrefix,
        workload.batchShare,
      ];

      if (
        numericValues.some((value) => !Number.isFinite(value) || value < 0) ||
        workload.requests > 1_000_000_000_000 ||
        workload.inputTokens > 2_000_000 ||
        workload.outputTokens > 2_000_000 ||
        workload.repeatedPrefix > 100 ||
        workload.batchShare > 100
      ) {
        setAnalysisError(
          "Enter valid values. Requests are limited to 1 trillion per month, tokens to 2 million per request, and percentages to 0 through 100."
        );
        return;
      }

      const result = calculateCatalogWorkloadCost(workload);
      if (!result) {
        setAnalysisError(
          "Pricing not found for " +
            workload.provider +
            " / " +
            workload.model +
            ". Select a model from the list."
        );
        return;
      }

      calculated.push({
        id: item.id,
        provider: workload.provider,
        model: workload.model,
        result,
        recommendations: recommendModels(
          workload,
          result.currentMonthlyCost
        ),
      });
    }

    setResults(calculated);
  }

  const fieldClass =
    "mt-2 w-full rounded-xl border border-[#DADCE0] bg-white px-4 py-3.5 text-base text-[#202124] outline-none transition focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/10";
  const labelClass = "text-sm font-medium text-[#5F6368]";

  return (
    <main className="analyze-shell min-h-screen bg-white">
      <header className="sticky top-0 z-50 border-b border-[#E8EAED] bg-white/90 px-4 backdrop-blur-xl sm:px-8">
        <nav className="mx-auto flex h-16 max-w-[1100px] items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="rounded-md border border-[#DADCE0] px-5 py-2.5 text-base font-semibold text-[#202124] transition hover:border-[#1A73E8] hover:text-[#1A73E8]"
          >
            Home
          </Link>
        </nav>
      </header>

      <div className="px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-[1040px]">
          <div className="mb-9 mt-3">
            <p className="inline-flex items-center rounded-full border border-[#D2E3FC] bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#174EA6]">
              OPTIQ AI · WORKLOAD ANALYZER
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-[#202124] sm:text-5xl">
              Understand and optimize your AI spend.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#5F6368] sm:text-lg">
              Add the models your product uses, describe their traffic, and get a clear estimate of where your AI costs can improve.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 text-sm font-medium text-[#5F6368]">
              <span className="rounded-full border border-[#E2E8F0] bg-white px-3 py-2">No account required</span>
              <span className="rounded-full border border-[#E2E8F0] bg-white px-3 py-2">7 AI providers</span>
              <span className="rounded-full border border-[#E2E8F0] bg-white px-3 py-2">Shareable cost report</span>
            </div>
          </div>

          <section className="mt-8 border-t border-[#DADCE0] bg-white py-8 sm:py-10">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A73E8]">
                  STEP 1 · OPTIONAL AI ASSIST
                </p>
                <h2 className="mt-2 text-xl font-semibold text-[#202124]">
                  Describe your workload in plain English
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5F6368]">
                  Gemini can prefill the form for you. Review and edit every value before calculating. You can skip this and enter details manually.
                </p>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#174EA6]">AI assisted</span>
            </div>
            <textarea
              className={fieldClass + " min-h-36 resize-y"}
              maxLength={5000}
              value={aiDescription}
              onChange={(event) => setAiDescription(event.target.value)}
              placeholder="Example: We handle 10,000 customer support requests monthly using OpenAI, with 1,000 input tokens and 500 output tokens per request."
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-[#6F7278]">
                {aiDescription.length}/5,000 characters
              </span>
              <button
                type="button"
                onClick={extractWithAI}
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1A73E8] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1765CC] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {aiLoading ? "Extracting workload..." : "Extract workload with AI"}
                {!aiLoading && <ArrowRight size={16} />}
              </button>
            </div>

            {aiError && (
              <p role="alert" className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {aiError} Manual entry is still available below.
              </p>
            )}

            {inferredFields && (
              <div className="mt-4 border-t border-[#E8EAED] bg-white py-4">
                <p className="text-base font-semibold text-[#202124]">
                  AI extraction added {inferredFields.length} workload(s) to the editable form.
                </p>
                <p className="mt-1 text-sm leading-6 text-[#5F6368]">
                  Review each field. Inferred values are marked below. Missing values remain blank and need your input.
                </p>
                {inferredFields.some((item) => item.fields.length > 0) && (
                  <ul className="mt-3 space-y-2 text-xs text-[#62666E]">
                    {inferredFields
                      .filter((item) => item.fields.length > 0)
                      .map((item) => (
                        <li key={item.id}>
                          <span className="font-semibold">
                            Workload{" "}
                            {workloads.findIndex((workload) => workload.id === item.id) + 1}{" "}
                            inferred:
                          </span>{" "}
                          {item.fields.join(", ")}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          <section className="workload-panel mt-8 rounded-3xl border border-[#E3EAF3] bg-[#F7F9FC] p-5 sm:p-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className="workload-step-badge">02</span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A73E8]">
                      STEP 2 · WORKLOAD INPUT
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#202A3A] sm:text-[28px]">
                      Build your workload profile
                    </h2>
                  </div>
                </div>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#687386]">
                  Add the models your product uses, then describe how much traffic each one handles. Keep a separate entry for every model and task.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <div className="workload-count">
                  <span className="workload-count-number">{workloads.length}</span>
                  <span>{workloads.length === 1 ? "workload added" : "workloads added"}</span>
                </div>
                <button
                  type="button"
                  onClick={addWorkload}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#C8D7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#174EA6] transition hover:border-[#1A73E8] hover:bg-[#F1F6FE]"
                >
                  <Plus size={16} /> Add workload
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {workloads.map((workload, index) => (
                <article
                  key={workload.id}
                  className="workload-card overflow-hidden rounded-2xl border border-[#E1E7F0] bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1F6] bg-white px-5 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="workload-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#202A3A]">
                          Workload {index + 1}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#7A8494]">
                          Model, usage and optimization settings
                        </p>
                      </div>
                    </div>
                    {workloads.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWorkload(workload.id)}
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#F0D9D8] bg-white px-3 py-2 text-xs font-semibold text-[#A34F4B] transition hover:border-[#D99B98] hover:bg-[#FFF8F7]"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>

                  <div className="space-y-7 px-5 py-6 sm:px-6 sm:py-7">
                    <div className="workload-group">
                      <div className="flex items-start gap-3">
                        <span className="workload-section-number">01</span>
                        <div>
                          <h4 className="text-sm font-semibold text-[#263247]">Model selection</h4>
                          <p className="mt-1 text-xs leading-5 text-[#7A8494]">
                            Choose the provider and the model currently running in your product.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Current provider</span>
                            {inferredBadge(workload.id, "provider")}
                          </span>
                          <select
                            className={fieldClass + " workload-control"}
                            required
                            value={workload.provider}
                            onChange={(event) => {
                              updateWorkload(workload.id, "provider", event.target.value);
                              updateWorkload(workload.id, "model", "");
                            }}
                          >
                            <option value="">Select a provider</option>
                            {providers.map((provider) => (
                              <option key={provider} value={provider}>
                                {provider}
                              </option>
                            ))}
                          </select>
                          <span className="workload-help">The company that provides the model API.</span>
                        </label>

                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Current model</span>
                            {inferredBadge(workload.id, "model")}
                          </span>
                          <select
                            className={fieldClass + " workload-control"}
                            required
                            value={workload.model}
                            onChange={(event) =>
                              updateWorkload(workload.id, "model", event.target.value)
                            }
                          >
                            <option value="">Select a model</option>
                            {(modelOptions[workload.provider] || []).map((model) => (
                              <option key={model} value={model}>
                                {model}{model.toLowerCase().includes("preview") || model === "qwen/qwen3.8-27b" ? " (Preview)" : ""}
                              </option>
                            ))}
                          </select>
                          <span className="workload-help">The exact model identifier used by your application.</span>
                        </label>
                      </div>
                    </div>

                    <div className="workload-group border-t border-[#EEF2F7] pt-7">
                      <div className="flex items-start gap-3">
                        <span className="workload-section-number">02</span>
                        <div>
                          <h4 className="text-sm font-semibold text-[#263247]">Monthly usage</h4>
                          <p className="mt-1 text-xs leading-5 text-[#7A8494]">
                            Use monthly averages. Token values are measured per request, not per month.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Requests per month</span>
                            {inferredBadge(workload.id, "requests")}
                          </span>
                          <input
                            className={fieldClass + " workload-control"}
                            type="number"
                            min="0"
                            required
                            placeholder="e.g. 100000"
                            value={workload.requests}
                            onChange={(event) =>
                              updateWorkload(workload.id, "requests", event.target.value)
                            }
                          />
                          <span className="workload-help">Total API calls made in a typical month.</span>
                        </label>

                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Average input tokens per request</span>
                            {inferredBadge(workload.id, "inputTokens")}
                          </span>
                          <input
                            className={fieldClass + " workload-control"}
                            type="number"
                            min="0"
                            required
                            placeholder="e.g. 1000"
                            value={workload.inputTokens}
                            onChange={(event) =>
                              updateWorkload(workload.id, "inputTokens", event.target.value)
                            }
                          />
                          <span className="workload-help">Tokens sent to the model in each request.</span>
                        </label>

                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Average output tokens per request</span>
                            {inferredBadge(workload.id, "outputTokens")}
                          </span>
                          <input
                            className={fieldClass + " workload-control"}
                            type="number"
                            min="0"
                            required
                            placeholder="e.g. 500"
                            value={workload.outputTokens}
                            onChange={(event) =>
                              updateWorkload(workload.id, "outputTokens", event.target.value)
                            }
                          />
                          <span className="workload-help">Tokens generated by the model in each response.</span>
                        </label>
                      </div>
                    </div>

                    <div className="workload-group border-t border-[#EEF2F7] pt-7">
                      <div className="flex items-start gap-3">
                        <span className="workload-section-number">03</span>
                        <div>
                          <h4 className="text-sm font-semibold text-[#263247]">Optimization preferences</h4>
                          <p className="mt-1 text-xs leading-5 text-[#7A8494]">
                            Set the quality your task needs and the share of traffic that can use cost saving options.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Task type</span>
                            {inferredBadge(workload.id, "task")}
                          </span>
                          <select
                            className={fieldClass + " workload-control"}
                            required
                            value={workload.task}
                            onChange={(event) =>
                              updateWorkload(workload.id, "task", event.target.value)
                            }
                          >
                            <option value="">Select task type</option>
                            <option value="chat">Chat</option>
                            <option value="classification">Classification / extraction</option>
                            <option value="summarisation">Summarisation</option>
                            <option value="code">Code generation</option>
                            <option value="rag">RAG / Q&amp;A</option>
                            <option value="agentic">Agentic / multi-step</option>
                          </select>
                          <span className="workload-help">The main job this model performs.</span>
                        </label>

                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Quality requirement</span>
                            {inferredBadge(workload.id, "quality")}
                          </span>
                          <select
                            className={fieldClass + " workload-control"}
                            required
                            value={workload.quality}
                            onChange={(event) =>
                              updateWorkload(workload.id, "quality", event.target.value)
                            }
                          >
                            <option value="">Select quality requirement</option>
                            <option value="frontier">Must stay frontier</option>
                            <option value="good_enough">Good enough is fine</option>
                            <option value="cheapest">Cheapest that works</option>
                          </select>
                          <span className="workload-help">How much capability this task requires.</span>
                        </label>

                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Repeated input prefix (%)</span>
                            {inferredBadge(workload.id, "repeatedPrefix")}
                          </span>
                          <input
                            className={fieldClass + " workload-control"}
                            type="number"
                            min="0"
                            max="100"
                            required
                            placeholder="e.g. 40"
                            value={workload.repeatedPrefix}
                            onChange={(event) =>
                              updateWorkload(workload.id, "repeatedPrefix", event.target.value)
                            }
                          />
                          <span className="workload-help">Input share reused across requests. Enter 0 if there is no repeated prefix.</span>
                        </label>

                        <label className={labelClass}>
                          <span className="flex items-center justify-between gap-2">
                            <span>Batch eligible requests (%)</span>
                            {inferredBadge(workload.id, "batchShare")}
                          </span>
                          <input
                            className={fieldClass + " workload-control"}
                            type="number"
                            min="0"
                            max="100"
                            required
                            placeholder="e.g. 25"
                            value={workload.batchShare}
                            onChange={(event) =>
                              updateWorkload(workload.id, "batchShare", event.target.value)
                            }
                          />
                          <span className="workload-help">Requests that can wait up to 24 hours. Enter 0 for real time traffic.</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-lg border-y border-[#DADCE0] bg-white py-5 sm:flex-row sm:items-center sm:p-6">
            <p className="text-sm text-[#6F7278]">
              Your entries are saved in this browser automatically.
            </p>
            <button
              type="button"
              onClick={calculateCosts}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1A73E8] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#1765CC]"
            >
              Calculate my AI costs <ArrowRight size={16} />
            </button>
          </div>

          {analysisError && (
            <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {analysisError}
            </p>
          )}

          {results && (
            <section className="mt-8 border-t border-[#DADCE0] bg-white py-8 sm:py-10">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A73E8]">
                STEP 3 · YOUR COST ANALYSIS
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#202124]">
                Estimated monthly AI spend
              </h2>

              {(() => {
                const current = results.reduce(
                  (sum, item) => sum + item.result.currentMonthlyCost,
                  0
                );
                const optimized = results.reduce(
                  (sum, item) => sum + item.result.optimizedMonthlyCost,
                  0
                );
                const savings = Math.max(0, current - optimized);

                return (
                  <>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="border-b border-[#DADCE0] bg-white p-5">
                        <p className="text-sm text-[#5F6368]">Current monthly cost</p>
                        <p className="mt-2 text-xl font-semibold text-[#242A35]">
                          {money(current)}
                        </p>
                      </div>
                      <div className="border-b border-[#DADCE0] bg-white p-5">
                        <p className="text-sm text-[#5F6368]">Optimized monthly cost</p>
                        <p className="mt-2 text-xl font-semibold text-[#242A35]">
                          {money(optimized)}
                        </p>
                      </div>
                      <div className="border-b border-[#DADCE0] bg-white p-5">
                        <p className="text-sm text-[#5F6368]">Estimated monthly savings</p>
                        <p className="mt-2 text-xl font-semibold text-[#1A73E8]">
                          {money(savings)}
                        </p>
                      </div>
                      <div className="border-b border-[#DADCE0] bg-white p-5">
                        <p className="text-sm text-[#5F6368]">Estimated annual savings</p>
                        <p className="mt-2 text-xl font-semibold text-[#242A35]">
                          {money(savings * 12)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-6 text-[#92949A]">
                      Estimates use the dated pricing catalog. Model tiers are qualitative provider documentation based placements, not independent benchmark scores. Routing assumes 20% of requests are simple enough for a smaller model and must be validated on your own evaluation set.
                    </p>

                    <div className="mt-7 border-t border-[#E8EAED] pt-5">
                      <h3 className="text-base font-semibold text-[#202124]">
                        Where the estimated savings come from
                      </h3>
                      {(() => {
                        const leverRows = [
                          { key: "modelDowngrade" as const, label: "Model downgrade" },
                          { key: "promptCaching" as const, label: "Prompt caching" },
                          { key: "batchProcessing" as const, label: "Batch processing" },
                          { key: "modelRouting" as const, label: "Intelligent routing" },
                          { key: "committedCapacity" as const, label: "Committed capacity (assumed 20%)" },
                        ];
                        const totals = leverRows.map((lever) => ({
                          ...lever,
                          value: results.reduce(
                            (sum, item) => sum + item.result.savingsBreakdown[lever.key],
                            0
                          ),
                        }));
                        const total = totals.reduce((sum, item) => sum + item.value, 0);

                        return (
                          <div className="mt-4 space-y-4">
                            {totals.map((lever) => (
                              <div key={lever.key}>
                                <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                                  <span className="text-[#62666E]">{lever.label}</span>
                                  <span className="font-semibold tabular-nums text-[#242A35]">
                                    {money(lever.value)}
                                  </span>
                                </div>
                                <div className="h-2 overflow-hidden bg-[#F0EEE9]">
                                  <div
                                    className="h-full bg-[#1A73E8]"
                                    style={{
                                      width: total > 0 ? String((lever.value / total) * 100) + "%" : "0%",
                                    }}
                                  />
                                </div>
                              </div>
                            ))}
                            <p className="text-sm text-[#6F7278]">
                              The bar chart allocates the calculated savings to each non overlapping lever. Routing and full model downgrade are alternatives and are never applied to the same traffic.
                            </p>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="mt-6 space-y-4">
                      {results.map((item) => (
                        <div
                          key={item.id}
                          className="border-t border-[#E8EAED] pt-4"
                        >
                          <p className="text-base font-semibold text-[#202124]">
                            {item.provider} · {item.model}
                          </p>
                          <p className="mt-1 text-sm text-[#777B83]">
                            Current: {money(item.result.currentMonthlyCost)} · Optimized: {money(item.result.optimizedMonthlyCost)} · Savings: {money(item.result.monthlySavings)}
                          </p>
                          <p className="mt-1 text-sm text-[#6F7278]">
                            Applied: {item.result.appliedLevers.join(", ") || "No applicable optimization levers"}
                          </p>
                          {item.result.selectedOptimization && (
                            <div className="mt-3 border-l-2 border-[#1A73E8] bg-white p-3">
                              <p className="text-xs font-semibold text-[#242A35]">
                                {item.result.selectedOptimization.type === "downgrade"
                                  ? "Lowest cost documented quality tier"
                                  : "Routing scenario: 20% of simple requests"}
                              </p>
                              <p className="mt-1 text-xs text-[#62666E]">
                                {item.result.selectedOptimization.provider} · {item.result.selectedOptimization.model} · {item.result.selectedOptimization.qualityTier}
                              </p>
                              <p className="mt-2 text-sm leading-6 text-[#5F6368]">
                                {item.result.selectedOptimization.reason}
                              </p>
                            </div>
                          )}

                          <div className="mt-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#1A73E8]">
                              Top model alternatives
                            </p>
                            {item.recommendations.length > 0 ? (
                              <div className="mt-3 space-y-2">
                                {item.recommendations.map((option) => (
                                  <div
                                    key={option.provider + "-" + option.model}
                                    className="flex flex-wrap justify-between gap-2 bg-white p-3 text-sm"
                                  >
                                    <div>
                                      <p className="font-medium text-[#242A35]">
                                        {option.provider} · {option.model}
                                      </p>
                                      <p className="text-xs font-medium capitalize text-[#777B83]">
                                        Quality tier: {option.qualityTier}
                                      </p>
                                      <p className="mt-1 max-w-xl text-sm leading-6 text-[#5F6368]">
                                        {option.reason}
                                      </p>
                                      <p className="mt-1 max-w-xl text-sm leading-6 text-[#6F7278]">
                                        Trade off: {option.tradeoff}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-medium text-[#242A35]">
                                        {money(option.monthlyCost)}/mo
                                      </p>
                                      <p className="text-sm text-[#5F6368]">
                                        Savings: {money(option.monthlySavings)}/mo
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-sm leading-6 text-[#5F6368]">
                                No cheaper model with a documented task quality tier is available for this workload and quality requirement. Keep the current model or evaluate another provider yourself.
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 border-t border-[#E8EAED] pt-6">
                      {savings > 1000 ? (
                        <div className="mb-5 border border-[#D9C7B6] bg-white p-4 sm:p-5">
                          <p className="text-base font-semibold text-[#202124]">
                            A larger workload may benefit from Meterline capacity.
                          </p>
                          <p className="mt-1 text-sm leading-7 text-[#5F6368]">
                            Your estimate is above $1,000 in monthly savings. Request a conversation about committed capacity. The 20% discount shown in this calculator is an assignment assumption, not a live offer.
                          </p>
                        </div>
                      ) : savings < 50 ? (
                        <div className="mb-5 border-t border-[#E8EAED] bg-white py-4 sm:p-5">
                          <p className="text-base font-semibold text-[#202124]">
                            Your current setup looks fairly efficient.
                          </p>
                          <p className="mt-1 text-sm leading-7 text-[#5F6368]">
                            Estimated savings are below $50 per month. Rather than invent a larger opportunity, save this stack and register your request for price drop updates. Automatic price monitoring is not active yet.
                          </p>
                        </div>
                      ) : (
                        <div className="mb-5">
                          <p className="text-base font-semibold text-[#202124]">
                            Save and share this report
                          </p>
                          <p className="mt-1 text-sm leading-7 text-[#5F6368]">
                            We will email you a public link. Your email and company details are stored privately and are not included in the shared report.
                          </p>
                        </div>
                      )}

                      <form
                        className="grid gap-4 sm:grid-cols-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void saveReport(savings);
                        }}
                      >
                        <label className={labelClass}>
                          Email address
                          <input
                            className={fieldClass}
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            required
                            value={leadEmail}
                            onChange={(event) => setLeadEmail(event.target.value)}
                            placeholder="you@company.com"
                          />
                        </label>
                        <label className={labelClass}>
                          Company name (optional)
                          <input
                            className={fieldClass}
                            type="text"
                            maxLength={150}
                            autoComplete="organization"
                            value={leadCompany}
                            onChange={(event) => setLeadCompany(event.target.value)}
                            placeholder="Company"
                          />
                        </label>
                        <label className={labelClass}>
                          Your role (optional)
                          <input
                            className={fieldClass}
                            type="text"
                            maxLength={80}
                            autoComplete="organization-title"
                            value={leadRole}
                            onChange={(event) => setLeadRole(event.target.value)}
                            placeholder="Engineering lead, founder..."
                          />
                        </label>
                        <label className={labelClass}>
                          Monthly LLM spend (optional)
                          <select
                            className={fieldClass}
                            value={leadSpendBand}
                            onChange={(event) => setLeadSpendBand(event.target.value)}
                          >
                            <option value="not_sure">Prefer not to say</option>
                            <option value="under_50">Under $50</option>
                            <option value="50_250">$50 to $250</option>
                            <option value="250_1000">$250 to $1,000</option>
                            <option value="1000_5000">$1,000 to $5,000</option>
                            <option value="5000_plus">$5,000 or more</option>
                          </select>
                        </label>

                        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
                          <p className="max-w-xl text-sm leading-6 text-[#6F7278]">
                            By submitting, you ask Optiq AI to save this report and send the report email. We do not publish your email or company name.
                          </p>
                          <button
                            type="submit"
                            disabled={leadLoading || Boolean(savedReportUrl)}
                            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1A73E8] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#1765CC] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {leadLoading
                              ? "Saving report..."
                              : savings > 1000
                                ? "Save report and request a call"
                                : savings < 50
                                  ? "Email me when prices drop"
                                  : "Email me my report"}
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      </form>

                      {leadError && (
                        <p role="alert" className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                          {leadError}
                        </p>
                      )}

                      {savedReportUrl && (
                        <div className="mt-5 border-t border-[#E8EAED] bg-white py-4">
                          <p className="text-base font-semibold text-[#202124]">
                            Your report is saved.
                          </p>
                          <p className="mt-1 text-sm leading-6 text-[#5F6368]">
                            {savings < 50
                              ? "Your price drop request has been saved with this report. Automatic price monitoring is not active yet."
                              : reportEmailStatus === "accepted"
                                ? "Resend accepted the email for delivery. Inbox placement is not guaranteed."
                                : reportEmailStatus === "not_configured"
                                  ? "Email is not configured. Add RESEND_API_KEY and EMAIL_FROM to the Vercel Production environment and redeploy."
                                  : reportEmailStatus === "rejected"
                                    ? "Resend rejected the email. Verify your API key and sending domain. Your report link is available below."
                                    : "The email provider could not be reached. Your report link is available below."}
                          </p>
                          {reportEmailMessage && (
                            <p
                              role="status"
                              aria-live="polite"
                              className={reportEmailStatus === "accepted"
                                ? "mt-2 text-sm text-[#287A4B]"
                                : "mt-2 border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"}
                            >
                              {reportEmailMessage}
                            </p>
                          )}
                          {savings < 50 && reportEmailStatus === "accepted" && (
                            <p className="mt-2 text-sm text-[#5F6368]">
                              A confirmation message has also been sent to your email.
                            </p>
                          )}
                          <a
                            href={savedReportUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 block break-all text-sm font-medium text-[#1A73E8] underline"
                          >
                            {savedReportUrl}
                          </a>
                          <button
                            type="button"
                            onClick={copyReportLink}
                            className="mt-3 rounded-full border border-[#D9D3CA] px-4 py-2 text-xs font-semibold text-[#242A35] hover:bg-white"
                          >
                            Copy report link
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
