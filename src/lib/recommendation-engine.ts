import {
  calculateBaseCost,
  type CostWorkload,
  type ModelPricing,
  type QualityRequirement,
} from "./cost-engine";
import {
  BENCHMARK_MODEL_PRICING,
} from "./pricing-catalog";
import {
  MODEL_BENCHMARKS,
  TASK_BENCHMARK_MAP,
} from "./model-benchmarks";

export type ModelRecommendation = {
  provider: string;
  model: string;
  monthlyCost: number;
  monthlySavings: number;
  qualityScore: number;
  benchmarkCategory: string;
  isProxy: boolean;
};

function getMinimumQuality(requirement: QualityRequirement): number {
  switch (requirement) {
    case "frontier":
      return 8.5;
    case "good_enough":
      return 7;
    case "cheapest":
      return 0;
  }
}

export function recommendModels(
  workload: CostWorkload,
  currentCost: number,
  catalog: ModelPricing[] = BENCHMARK_MODEL_PRICING
): ModelRecommendation[] {
  if (!Number.isFinite(currentCost) || currentCost <= 0) return [];

  const taskBenchmark = TASK_BENCHMARK_MAP[workload.task];
  const minimumQuality = getMinimumQuality(workload.quality);

  return catalog
    .flatMap((item) => {
      const benchmark = MODEL_BENCHMARKS.find(
        (entry) =>
          entry.provider.toLowerCase() === item.provider.toLowerCase() &&
          entry.model.toLowerCase() === item.model.toLowerCase()
      );

      if (!benchmark) return [];

      const rawScore = benchmark.scores[taskBenchmark.category];
      const qualityScore = rawScore / 10;

      if (qualityScore < minimumQuality) return [];

      const monthlyCost = calculateBaseCost(workload, item).total;

      if (monthlyCost >= currentCost) return [];

      return [{
        provider: item.provider,
        model: item.model,
        monthlyCost,
        monthlySavings: currentCost - monthlyCost,
        qualityScore,
        benchmarkCategory: taskBenchmark.label,
        isProxy: taskBenchmark.isProxy,
      }];
    })
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, 3);
}
