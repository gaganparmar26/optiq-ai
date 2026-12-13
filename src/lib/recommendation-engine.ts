import {
  calculateBaseCost,
  type CostWorkload,
  type ModelPricing,
  type QualityRequirement,
  type QualityTier,
} from "./cost-engine";
import {
  BENCHMARK_MODEL_PRICING,
  PRICING_CATALOG,
} from "./pricing-catalog";

type RecommendationCandidate = ModelPricing & { deprecated?: boolean };

export type ModelRecommendation = {
  provider: string;
  model: string;
  monthlyCost: number;
  monthlySavings: number;
  qualityTier: QualityTier;
  reason: string;
  tradeoff: string;
};

function getAllowedQualityTiers(
  requirement: QualityRequirement
): QualityTier[] {
  switch (requirement) {
    case "frontier":
      return ["frontier"];
    case "good_enough":
      return ["frontier", "balanced"];
    case "cheapest":
      return ["frontier", "balanced", "economical"];
  }
}

function describeRecommendation(
  task: CostWorkload["task"],
  tier: QualityTier
): { reason: string; tradeoff: string } {
  const taskNames: Record<CostWorkload["task"], string> = {
    chat: "chat",
    classification: "classification and extraction",
    summarisation: "summarisation",
    code: "code generation",
    rag: "retrieval augmented Q&A",
    agentic: "agentic multi step work",
  };

  const taskName = taskNames[task];

  if (tier === "frontier") {
    return {
      reason:
        "Provider documentation positions this model for demanding " +
        taskName +
        " workloads.",
      tradeoff:
        "Higher capability positioning usually comes with a higher token price. Validate on your own task set.",
    };
  }

  if (tier === "balanced") {
    return {
      reason:
        "Provider documentation supports this model as a balanced candidate for " +
        taskName +
        ".",
      tradeoff:
        "A cost and capability compromise. Run a task specific evaluation before replacing the current model.",
    };
  }

  return {
    reason:
      "Provider documentation positions this as a smaller, lower cost candidate for simpler " +
      taskName +
      " workloads.",
    tradeoff:
      "Lower cost can reduce accuracy on difficult requests. Use for low risk traffic only after evaluating failures.",
  };
}

export function recommendModels(
  workload: CostWorkload,
  currentCost: number,
  catalog: RecommendationCandidate[] = [
    ...PRICING_CATALOG,
    ...BENCHMARK_MODEL_PRICING,
  ]
): ModelRecommendation[] {
  if (!Number.isFinite(currentCost) || currentCost <= 0) return [];

  const allowedTiers = getAllowedQualityTiers(workload.quality);
  const seen = new Set<string>();

  return catalog
    .flatMap((item) => {
      const key = item.provider.toLowerCase() + "/" + item.model.toLowerCase();
      if (seen.has(key)) return [];
      seen.add(key);

      if (item.deprecated) return [];

      const qualityTier = item.qualityTiers[workload.task];
      if (!qualityTier || !allowedTiers.includes(qualityTier)) return [];

      // Preview models have no task quality tier and are intentionally excluded.
      const monthlyCost = calculateBaseCost(workload, item).total;

      if (!Number.isFinite(monthlyCost) || monthlyCost <= 0 || monthlyCost >= currentCost) {
        return [];
      }

      const description = describeRecommendation(workload.task, qualityTier);

      return [{
        provider: item.provider,
        model: item.model,
        monthlyCost,
        monthlySavings: currentCost - monthlyCost,
        qualityTier,
        ...description,
      }];
    })
    .sort((a, b) => {
      if (a.monthlyCost !== b.monthlyCost) {
        return a.monthlyCost - b.monthlyCost;
      }

      const tierRank: Record<QualityTier, number> = {
        frontier: 3,
        balanced: 2,
        economical: 1,
      };

      return tierRank[b.qualityTier] - tierRank[a.qualityTier];
    })
    .slice(0, 3);
}
