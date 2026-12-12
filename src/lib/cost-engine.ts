import { getModelPricing } from "./pricing-catalog";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement =
  | "frontier"
  | "good_enough"
  | "cheapest";

export type ModelPricing = {
  provider: string;
  model: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion?: number;
  cacheWritePerMillion?: number;
  cacheWriteFrequency?: number;
  batchMultiplier?: number;
  qualityTiers: Partial<Record<TaskType, number>>;

  /**
   * Optional per-request prompt length threshold for providers that
   * publish different prices above a context threshold.
   *
   * The current workload form records average input tokens, so this
   * estimate selects the applicable rate using that average. Mixed
   * workloads that straddle the threshold need a distribution field
   * before their billing can be modelled exactly.
   */
  longContextThresholdInputTokens?: number;
  longContextInputPerMillion?: number;
  longContextOutputPerMillion?: number;
  longContextCachedInputPerMillion?: number;
  longContextCacheWritePerMillion?: number;
};

export type CostWorkload = {
  id: number;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  repeatedPrefix: number;
  batchShare: number;
};

export type CostBreakdown = {
  inputCost: number;
  outputCost: number;
  total: number;
};

export const ROUTING_SHARE = 0.2;
export const COMMITTED_DISCOUNT = 0.2;

function safeShare(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value)) / 100;
}

function resolvePricingForWorkload(
  workload: CostWorkload,
  pricing: ModelPricing
): ModelPricing {
  const threshold = pricing.longContextThresholdInputTokens;

  if (
    threshold === undefined ||
    !Number.isFinite(threshold) ||
    workload.inputTokens <= threshold
  ) {
    return pricing;
  }

  return {
    ...pricing,
    inputPerMillion:
      pricing.longContextInputPerMillion ?? pricing.inputPerMillion,
    outputPerMillion:
      pricing.longContextOutputPerMillion ?? pricing.outputPerMillion,
    cachedInputPerMillion:
      pricing.longContextCachedInputPerMillion ??
      pricing.cachedInputPerMillion,
    cacheWritePerMillion:
      pricing.longContextCacheWritePerMillion ??
      pricing.cacheWritePerMillion,
  };
}

export function calculateBaseCost(
  workload: CostWorkload,
  pricing: ModelPricing
): CostBreakdown {
  const effectivePricing = resolvePricingForWorkload(workload, pricing);
  const requests = Math.max(0, workload.requests);
  const inputTokens = Math.max(0, workload.inputTokens);
  const outputTokens = Math.max(0, workload.outputTokens);

  const inputCost =
    (requests * inputTokens * effectivePricing.inputPerMillion) / 1_000_000;

  const outputCost =
    (requests * outputTokens * effectivePricing.outputPerMillion) / 1_000_000;

  return {
    inputCost,
    outputCost,
    total: inputCost + outputCost,
  };
}

export function calculateCachedInputCost(
  totalInputCost: number,
  repeatedPrefixShare: number,
  standardInputPrice: number,
  cachedInputPrice: number,
  cacheWritePrice?: number,
  cacheWriteFrequency = 10
): number {
  if (
    !Number.isFinite(totalInputCost) ||
    standardInputPrice <= 0 ||
    cachedInputPrice < 0
  ) {
    return Math.max(0, totalInputCost);
  }

  const share = safeShare(repeatedPrefixShare);
  const cachedPortion = totalInputCost * share;
  const uncachedPortion = totalInputCost - cachedPortion;

  if (cacheWritePrice === undefined) {
    return (
      uncachedPortion +
      cachedPortion * (cachedInputPrice / standardInputPrice)
    );
  }

  const writeFrequency = safeShare(cacheWriteFrequency);
  const readFrequency = 1 - writeFrequency;
  const readCost =
    cachedPortion * readFrequency *
    (cachedInputPrice / standardInputPrice);
  const writeCost =
    cachedPortion * writeFrequency *
    (cacheWritePrice / standardInputPrice);

  return uncachedPortion + readCost + writeCost;
}

export function applyBatchDiscount(
  cost: number,
  eligibleShare: number,
  batchMultiplier: number
): number {
  const share = safeShare(eligibleShare);
  const multiplier = Math.min(1, Math.max(0, batchMultiplier));

  return cost * (1 - share) + cost * share * multiplier;
}

export function applyCommittedDiscount(cost: number): number {
  return Math.max(0, cost) * (1 - COMMITTED_DISCOUNT);
}

export function calculateAnnualSavings(
  currentMonthlyCost: number,
  optimizedMonthlyCost: number
): number {
  return Math.max(0, currentMonthlyCost - optimizedMonthlyCost) * 12;
}

export type WorkloadCostResult = {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  appliedLevers: string[];
  savingsBreakdown: {
    promptCaching: number;
    batchProcessing: number;
    committedCapacity: number;
    modelRouting: number;
  };
};

export function calculateCatalogWorkloadCost(
  workload: CostWorkload
): WorkloadCostResult | null {
  const catalogPricing = getModelPricing(workload.provider, workload.model);

  if (!catalogPricing) return null;

  const pricing = resolvePricingForWorkload(workload, catalogPricing);
  const base = calculateBaseCost(workload, pricing);
  const batchShare = safeShare(workload.batchShare);

  // Batch and regular traffic are separated before applying any discounts.
  const batchInputCost = base.inputCost * batchShare;
  const batchOutputCost = base.outputCost * batchShare;

  const regularInputCost = base.inputCost * (1 - batchShare);
  const regularOutputCost = base.outputCost * (1 - batchShare);

  let optimizedRegularInput = regularInputCost;
  let promptCachingSavings = 0;
  let batchProcessingSavings = 0;
  let committedCapacitySavings = 0;
  const appliedLevers: string[] = [];

  // Prompt caching is applied only to regular traffic. The assumed write
  // frequency is an application assumption, not a provider metric.
  if (
    pricing.cachedInputPerMillion !== undefined &&
    safeShare(workload.repeatedPrefix) > 0
  ) {
    optimizedRegularInput = calculateCachedInputCost(
      regularInputCost,
      workload.repeatedPrefix,
      pricing.inputPerMillion,
      pricing.cachedInputPerMillion,
      pricing.cacheWritePerMillion,
      pricing.cacheWriteFrequency ?? 10
    );

    promptCachingSavings = Math.max(
      0,
      regularInputCost - optimizedRegularInput
    );
    if (promptCachingSavings > 0) {
      appliedLevers.push("Prompt caching");
    }
  }

  // Batch discount applies only to batch eligible traffic.
  let optimizedBatchCost = batchInputCost + batchOutputCost;

  if (pricing.batchMultiplier !== undefined && batchShare > 0) {
    optimizedBatchCost = applyBatchDiscount(
      optimizedBatchCost,
      100,
      pricing.batchMultiplier
    );

    batchProcessingSavings = Math.max(
      0,
      batchInputCost + batchOutputCost - optimizedBatchCost
    );
    if (batchProcessingSavings > 0) {
      appliedLevers.push("Batch processing");
    }
  }

  // Commitment is an assignment assumption and applies only to regular
  // traffic. Batch traffic does not receive the commitment discount.
  const regularCostBeforeCommitment =
    optimizedRegularInput + regularOutputCost;

  const optimizedRegularCost =
    applyCommittedDiscount(regularCostBeforeCommitment);

  committedCapacitySavings = Math.max(
    0,
    regularCostBeforeCommitment - optimizedRegularCost
  );
  if (committedCapacitySavings > 0) {
    appliedLevers.push("Committed capacity (20% assumption)");
  }

  const optimizedMonthlyCost = Math.max(
    0,
    optimizedRegularCost + optimizedBatchCost
  );

  const monthlySavings = Math.max(0, base.total - optimizedMonthlyCost);

  return {
    currentMonthlyCost: base.total,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings: calculateAnnualSavings(
      base.total,
      optimizedMonthlyCost
    ),
    appliedLevers,
    savingsBreakdown: {
      promptCaching: promptCachingSavings,
      batchProcessing: batchProcessingSavings,
      committedCapacity: committedCapacitySavings,
      modelRouting: 0,
    },
  };
}
