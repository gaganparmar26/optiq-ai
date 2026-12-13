"use client";

import { useState } from "react";
import Link from "next/link";
import BrandLogo from "@/components/brand-logo";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  CircleDollarSign,
  Code2,
  Cpu,
  Layers3,
  LockKeyhole,
  Menu,
  Network,
  X,
  Sparkles,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Cpu,
    title: "Smarter model selection",
    description:
      "Find lower cost models that can handle your workload without unnecessary quality trade offs.",
  },
  {
    icon: Layers3,
    title: "Prompt caching",
    description:
      "Identify repeated context and estimate how much caching could reduce your monthly API bill.",
  },
  {
    icon: Zap,
    title: "Batch optimization",
    description:
      "Discover savings opportunities in requests that do not need an immediate response.",
  },
  {
    icon: Network,
    title: "Intelligent routing",
    description:
      "Explore a smarter way to send simple requests to smaller models and keep complex work on stronger ones.",
  },
  {
    icon: BarChart3,
    title: "Clear cost breakdown",
    description:
      "Understand your current spending, potential savings and the impact of each optimization.",
  },
  {
    icon: LockKeyhole,
    title: "Transparent analysis",
    description:
      "Review assumptions, pricing sources and recommendations before making a decision.",
  },
];

const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together AI",
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="home-page min-h-screen overflow-hidden bg-white">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E8EAED]/80 bg-white/95 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <BrandLogo />

          <div className="hidden items-center gap-7 lg:flex">
            <a href="#features" className="nav-link text-sm font-medium text-slate-600 transition hover:text-[#1A73E8]">
              Features
            </a>
            <a href="#how-it-works" className="nav-link text-sm font-medium text-slate-600 transition hover:text-[#1A73E8]">
              How it works
            </a>
            <a href="#providers" className="nav-link text-sm font-medium text-slate-600 transition hover:text-[#1A73E8]">
              Providers
            </a>
            <Link href="/privacy" className="nav-link text-sm font-medium text-slate-600 transition hover:text-[#1A73E8]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="nav-link text-sm font-medium text-slate-600 transition hover:text-[#1A73E8]">
              Terms &amp; Conditions
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a href="/analyze" className="nav-cta inline-flex items-center gap-2 rounded-full bg-[#1A73E8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1765CC] sm:text-base">
              Get started <ArrowRight size={16} />
            </a>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="nav-menu-toggle inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DADCE0] bg-white text-[#3C4043] transition hover:border-[#AECBFA] hover:bg-[#F8FBFF] lg:hidden"
            >
              <span className={mobileMenuOpen ? "nav-menu-icon is-open" : "nav-menu-icon"}>
                {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
              </span>
            </button>
          </div>
        </nav>
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="mobile-nav-panel border-t border-[#E8EAED] bg-white px-5 py-4 shadow-[0_16px_28px_rgba(60,64,67,0.10)] lg:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[1240px] flex-col gap-1">
              <a onClick={() => setMobileMenuOpen(false)} href="#features" className="mobile-nav-link">Features</a>
              <a onClick={() => setMobileMenuOpen(false)} href="#how-it-works" className="mobile-nav-link">How it works</a>
              <a onClick={() => setMobileMenuOpen(false)} href="#providers" className="mobile-nav-link">Providers</a>
              <Link onClick={() => setMobileMenuOpen(false)} href="/privacy" className="mobile-nav-link">Privacy Policy</Link>
              <Link onClick={() => setMobileMenuOpen(false)} href="/terms" className="mobile-nav-link">Terms &amp; Conditions</Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative px-5 pb-20 pt-20 sm:px-8 sm:pt-28">
        <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[440px] w-[850px] -translate-x-1/2 rounded-full bg-[#E8F0FE]/70 blur-[110px]" />

        <div className="mx-auto max-w-[900px] text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-lg font-semibold tracking-wide text-[#1A73E8] shadow-sm">
            <Sparkles size={14} />
            INTELLIGENT AI COST OPTIMIZATION
            <ChevronRight size={14} />
          </div>

          <h1 className="text-5xl font-semibold leading-[1.10] tracking-[-0.045em] text-[#242A35] sm:text-7xl lg:text-[88px]">
            Make your AI
            <br />
            <span className="text-[#1A73E8]">cost less.</span>
            Do more.
          </h1>

          <p className="mx-auto mt-7 max-w-[650px] text-lg leading-8 text-slate-600 sm:text-xl">
            Find smarter models, uncover hidden savings and optimize your LLM
            spending without compromising the quality of your AI products.
          </p>

          <div id="analyze" className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a href="/analyze" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-8 py-4 text-lg font-semibold text-white shadow-[0_8px_24px_rgba(26,115,232,0.20)] transition hover:-translate-y-0.5 hover:bg-[#1765CC] sm:w-auto">
              Analyze your AI costs <ArrowRight size={17} />
            </a>
            <a href="#features" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#DADCE0] bg-white px-8 py-4 text-lg font-semibold text-[#242A35] transition hover:border-orange-200 sm:w-auto">
              Explore features <ArrowUpRight size={16} />
            </a>
          </div>

          <p className="mt-5 text-base text-[#6F7278]">
            Free to use · No account required · Results in seconds
          </p>
        </div>

        {/* Product preview */}
        <div className="mx-auto mt-20 max-w-[1050px]">
          <div className="overflow-hidden rounded-2xl border border-[#E3E9EF] bg-white shadow-[0_25px_90px_rgba(23,37,84,0.09)]">
            <div className="flex items-center justify-between border-b border-[#EEF1F5] px-5 py-4 sm:px-7">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1A73E8]" />
                <span className="text-lg font-semibold text-[#242A35]">Your AI cost overview</span>
              </div>
              <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[10px] font-semibold text-stone-700">
                PRODUCT PREVIEW
              </span>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-3 sm:p-8">
              <div className="rounded-2xl border border-[#E8EAED] bg-white shadow-sm p-5">
                <p className="text-base font-medium text-[#5F6368]">Current monthly spend</p>
                <p className="mt-3 text-4xl font-semibold tracking-tight text-[#242A35]">$4,800</p>
                <p className="mt-2 text-base text-[#6F7278]">Illustrative example</p>
              </div>
              <div className="rounded-2xl border border-[#D2E3FC] bg-[#F8FBFF] shadow-sm p-5">
                <p className="text-base font-medium text-stone-700">Optimized monthly spend</p>
                <p className="mt-3 text-4xl font-semibold tracking-tight text-[#343B46]">$2,940</p>
                <p className="mt-2 text-base text-stone-700">Illustrative example</p>
              </div>
              <div className="rounded-2xl border border-[#E8EAED] bg-white shadow-sm p-5">
                <p className="text-base font-medium text-[#5F6368]">Potential monthly savings</p>
                <p className="mt-3 text-4xl font-semibold tracking-tight text-[#1A73E8]">$1,860</p>
                <p className="mt-2 text-base text-[#6F7278]">Illustrative example</p>
              </div>
            </div>

            <div className="mx-5 mb-6 rounded-xl bg-[#F8FAFC] p-5 sm:mx-8 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-[#242A35]">Optimization opportunities</p>
                  <p className="mt-1 text-base text-[#5F6368]">Example of the analysis we aim to provide</p>
                </div>
                <CircleDollarSign className="text-[#1A73E8]" size={25} />
              </div>
              <div className="mt-6 space-y-4">
                {[
                  { name: "Model downgrade", value: "38%", width: "76%" },
                  { name: "Prompt caching", value: "24%", width: "48%" },
                  { name: "Batch processing", value: "18%", width: "36%" },
                ].map((item) => (
                  <div key={item.name}>
                    <div className="mb-2 flex justify-between text-base">
                      <span className="font-medium text-slate-600">{item.name}</span>
                      <span className="font-semibold text-[#1A73E8]">{item.value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-[#1A73E8]" style={{ width: item.width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-[#6F7278]">
            Illustrative figures only. Actual savings will be calculated from your workload and verified pricing.
          </p>
        </div>
      </section>

      {/* Providers */}
      <section id="providers" className="border-y border-[#E8EAED] bg-white/70 px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-[1050px] text-center">
          <p className="text-lg font-semibold tracking-[0.14em] text-[#6F7278]">
            BUILT FOR THE AI ECOSYSTEM
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
            {providers.map((provider) => (
              <span key={provider} className="text-lg font-semibold tracking-tight text-[#5F6368]">
                {provider}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-5 py-24 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1100px]">
          <div className="max-w-[650px]">
            <span className="text-base font-bold tracking-[0.16em] text-[#1A73E8]">WHAT YOU GET</span>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.035em] text-[#202124] sm:text-6xl">
              Everything you need to spend smarter on AI.
            </h2>
            <p className="mt-5 leading-8 text-[#5F6368]">
              One clear picture of your LLM spending, with practical ways to make every token count.
            </p>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="group">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8EAED] bg-white shadow-sm text-[#1A73E8] transition duration-300 group-hover:-translate-y-1 group-hover:bg-stone-100">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#242A35]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-base leading-7 text-[#5F6368]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-white px-5 py-24 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1100px]">
          <div className="text-center">
            <span className="text-base font-bold tracking-[0.16em] text-[#1A73E8]">SIMPLE BY DESIGN</span>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.035em] text-[#202124] sm:text-6xl">
              From workload to savings.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#5F6368]">
              No complicated spreadsheets. Just describe your workload, review the analysis and understand your options.
            </p>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {[
              { n: "01", title: "Describe your workload", text: "Enter your model usage manually or describe it in plain English." },
              { n: "02", title: "Review your analysis", text: "Check extracted usage, pricing assumptions and suggested alternatives." },
              { n: "03", title: "Discover your savings", text: "See optimization opportunities and a clear breakdown of potential costs." },
            ].map((step) => (
              <div key={step.n} className="relative border-t border-[#E8EAED] pt-7">
                <span className="text-base font-bold text-[#1A73E8]">{step.n}</span>
                <h3 className="mt-4 text-lg font-semibold text-[#242A35]">{step.title}</h3>
                <p className="mt-3 text-base leading-7 text-[#5F6368]">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-[1100px] overflow-hidden rounded-[2rem] border border-[#D2E3FC] bg-[#F3F7FF] px-7 py-20 text-center shadow-[0_18px_60px_rgba(60,64,67,0.08)] sm:px-14 sm:py-24">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D2E3FC] text-[#174EA6]">
            <Code2 size={24} />
          </div>
          <h2 className="mx-auto mt-7 max-w-2xl text-4xl font-semibold tracking-tight text-[#174EA6] sm:text-6xl">
            Your AI bill deserves a smarter strategy.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600">
            Understand your costs, explore your options and make more informed decisions about your AI infrastructure.
          </p>
          <a href="/analyze" className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#1A73E8] px-8 py-4 text-lg font-semibold text-white transition hover:bg-[#1765CC]">
            Start your free analysis <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#DADCE0] bg-white px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-between gap-6 sm:flex-row">
          <Logo />
          <p className="text-center text-base text-[#6F7278]">
            © 2026 Optiq AI. Built for smarter AI spending.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-6 text-base font-medium text-[#5F6368]">
            <a href="#features" className="hover:text-[#1A73E8]">Features</a>
            <a href="#how-it-works" className="hover:text-[#1A73E8]">How it works</a>
            <Link href="/privacy" className="hover:text-[#1A73E8]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#1A73E8]">Terms &amp; Conditions</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
