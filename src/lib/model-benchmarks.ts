import type { TaskType } from "./cost-engine";

export type LiveBenchCategory =
  | "reasoning"
  | "coding"
  | "agenticCoding"
  | "mathematics"
  | "dataAnalysis"
  | "language"
  | "instructionFollowing";

export type BenchmarkProfile = {
  provider: string;
  model: string;
  displayName: string;
  effort: string;
  overallScore: number;
  scores: Record<LiveBenchCategory, number>;
  benchmark: "LiveBench 2.0";
  release: "2026-11-06";
  sourceUrl: string;
};

export const TASK_BENCHMARK_MAP: Record<
  TaskType,
  {
    category: LiveBenchCategory;
    label: string;
    isProxy: boolean;
  }
> = {
  chat: {
    category: "language",
    label: "Language",
    isProxy: false,
  },
  classification: {
    category: "instructionFollowing",
    label: "Instruction Following",
    isProxy: true,
  },
  summarisation: {
    category: "language",
    label: "Language",
    isProxy: true,
  },
  code: {
    category: "coding",
    label: "Coding",
    isProxy: false,
  },
  rag: {
    category: "reasoning",
    label: "Reasoning",
    isProxy: true,
  },
  agentic: {
    category: "agenticCoding",
    label: "Agentic Coding",
    isProxy: false,
  },
};


export const MODEL_BENCHMARKS: BenchmarkProfile[] = [];
