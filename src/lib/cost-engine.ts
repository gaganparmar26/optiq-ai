import {
  BENCHMARK_MODEL_PRICING,
  getModelPricing,
  PRICING_CATALOG,
} from "./pricing-catalog";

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

export type QualityTier = "frontier" | "balanced" | "economical";

export type ModelPricing = {
  provider: string;
  model: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion?: number;
  cacheWritePerMillion?: number;
  cacheWriteFrequency?: number;
  batchMultiplier?: number;
  qualityTiers: Partial<Record<TaskType, QualityTier>>;
  qualityNotes?: string;

  /**
   * Optional per-request prompt length threshold for providers that
   * publish different prices above a context threshold.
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

const ALL_CATALOG_MODELS: ModelPricing[] = [
  ...PRICING_CATALOG,
  ...BENCHMARK_MODEL_PRICING,
];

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

function getTaskLabel(task: TaskType): string {
  const labels: Record<TaskType, string> = {
    chat: "chat",
    classification: "classification and extraction",
    summarisation: "summarisation",
    code: "code generation",
    rag: "retrieval augmented Q&A",
    agentic: "agentic multi-step work",
  };
  return labels[task];
}

function getTierReason(task: TaskType, tier: QualityTier): string {
  if (tier === "frontier") {
    return "Provider documentation positions this model for demanding " +
      getTaskLabel(task) +
      " workloads. Validate it against your own evaluation set.";
  }

  if (tier === "balanced") {
    return "Provider documentation describes this as a balanced candidate for " +
      getTaskLabel(task) +
      ". Check task accuracy before moving production traffic.";
  }

  return "Provider documentation positions this smaller model for simpler " +
    getTaskLabel(task) +
    " workloads. Test failure rates before using it for complex requests.";
}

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

function isCheaperCandidate(
  workload: CostWorkload,
  currentPricing: ModelPricing,
  candidate: ModelPricing
): boolean {
  if (
    currentPricing.provider.toLowerCase() === candidate.provider.toLowerCase() &&
    currentPricing.model.toLowerCase() === candidate.model.toLowerCase()
  ) {
    return false;
  }

  const currentCost = calculateBaseCost(workload, currentPricing).total;
  const candidateCost = calculateBaseCost(workload, candidate).total;
  return candidateCost > 0 && candidateCost < currentCost;
}

function findDowngradeCandidate(
  workload: CostWorkload,
  currentPricing: ModelPricing
): ModelPricing | undefined {
  const allowedTiers = getAllowedQualityTiers(workload.quality);

  return ALL_CATALOG_MODELS
    .filter((candidate) => {
      const tier = candidate.qualityTiers[workload.task];
      return tier !== undefined &&
        allowedTiers.includes(tier) &&
        isCheaperCandidate(workload, currentPricing, candidate);
    })
    .sort(
      (a, b) =>
        calculateBaseCost(workload, a).total -
        calculateBaseCost(workload, b).total
    )[0];
}

function findRoutingCandidate(
  workload: CostWorkload,
  currentPricing: ModelPricing
): ModelPricing | undefined {
  // Routing to an economical model is only considered when the visitor
  // permits a balanced quality level. The 20% easy request share is an
  // explicit scenario assumption, not a measured request classification.
  if (workload.quality !== "good_enough" || ROUTING_SHARE <= 0) {
    return undefined;
  }

  return ALL_CATALOG_MODELS
    .filter((candidate) =>
      candidate.qualityTiers[workload.task] === "economical" &&
      isCheaperCandidate(workload, currentPricing, candidate)
    )
    .sort(
      (a, b) =>
        calculateBaseCost(workload, a).total -
        calculateBaseCost(workload, b).total
    )[0];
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
  selectedOptimization?: {
    type: "downgrade" | "routing";
    provider: string;
    model: string;
    qualityTier: QualityTier;
    reason: string;
  };
  savingsBreakdown: {
    modelDowngrade: number;
    promptCaching: number;
    batchProcessing: number;
    modelRouting: number;
    committedCapacity: number;
  };
};

type CostSegment = {
  share: number;
  pricing: ModelPricing;
};

function calculateSegmentOptimizedCost(
  workload: CostWorkload,
  segment: CostSegment
): {
  optimized: number;
  promptCachingSavings: number;
  batchProcessingSavings: number;
  committedCapacitySavings: number;
} {
  const segmentWorkload: CostWorkload = {
    ...workload,
    requests: workload.requests * segment.share,
  };
  const pricing = resolvePricingForWorkload(segmentWorkload, segment.pricing);
  const base = calculateBaseCost(segmentWorkload, pricing);
  const batchShare = safeShare(workload.batchShare);

  // Batch and regular traffic are separate buckets. No traffic receives
  // both the cache and batch discounts.
  const batchInput = base.inputCost * batchShare;
  const batchOutput = base.outputCost * batchShare;
  const regularInput = base.inputCost * (1 - batchShare);
  const regularOutput = base.outputCost * (1 - batchShare);

  let optimizedRegularInput = regularInput;
  let promptCachingSavings = 0;

  if (
    pricing.cachedInputPerMillion !== undefined &&
    safeShare(workload.repeatedPrefix) > 0
  ) {
    optimizedRegularInput = calculateCachedInputCost(
      regularInput,
      workload.repeatedPrefix,
      pricing.inputPerMillion,
      pricing.cachedInputPerMillion,
      pricing.cacheWritePerMillion,
      pricing.cacheWriteFrequency ?? 10
    );
    promptCachingSavings = Math.max(
      0,
      regularInput - optimizedRegularInput
    );
  }

  let optimizedBatch = batchInput + batchOutput;
  let batchProcessingSavings = 0;

  if (pricing.batchMultiplier !== undefined && batchShare > 0) {
    optimizedBatch = applyBatchDiscount(
      optimizedBatch,
      100,
      pricing.batchMultiplier
    );
    batchProcessingSavings = Math.max(
      0,
      batchInput + batchOutput - optimizedBatch
    );
  }

  const regularBeforeCommitment = optimizedRegularInput + regularOutput;
  const regularAfterCommitment =
    applyCommittedDiscount(regularBeforeCommitment);
  const committedCapacitySavings = Math.max(
    0,
    regularBeforeCommitment - regularAfterCommitment
  );

  return {
    optimized: regularAfterCommitment + optimizedBatch,
    promptCachingSavings,
    batchProcessingSavings,
    committedCapacitySavings,
  };
}

export function calculateCatalogWorkloadCost(
  workload: CostWorkload
): WorkloadCostResult | null {
  const currentPricing = getModelPricing(workload.provider, workload.model);
  if (!currentPricing) return null;

  const currentBase = calculateBaseCost(workload, currentPricing);
  const downgradeCandidate = findDowngradeCandidate(workload, currentPricing);
  const routingCandidate = findRoutingCandidate(workload, currentPricing);

  const downgradeCost = downgradeCandidate
    ? calculateBaseCost(workload, downgradeCandidate).total
    : currentBase.total;

  const routingCost = routingCandidate
    ? calculateBaseCost(
        workload,
        currentPricing
      ).total * (1 - ROUTING_SHARE) +
      calculateBaseCost(workload, routingCandidate).total * ROUTING_SHARE
    : currentBase.total;

  // Downgrade and routing are alternative strategies. Select the lower
  // cost strategy; never apply both to the same workload.
  let segments: CostSegment[] = [{ share: 1, pricing: currentPricing }];
  let modelDowngradeSavings = 0;
  let modelRoutingSavings = 0;
  let selectedOptimization: WorkloadCostResult["selectedOptimization"];

  if (downgradeCandidate && downgradeCost < currentBase.total &&
      downgradeCost <= routingCost) {
    segments = [{ share: 1, pricing: downgradeCandidate }];
    modelDowngradeSavings = currentBase.total - downgradeCost;
    const qualityTier = downgradeCandidate.qualityTiers[workload.task] as QualityTier;
    selectedOptimization = {
      type: "downgrade",
      provider: downgradeCandidate.provider,
      model: downgradeCandidate.model,
      qualityTier,
      reason: getTierReason(workload.task, qualityTier),
    };
  } else if (routingCandidate && routingCost < currentBase.total) {
    segments = [
      { share: 1 - ROUTING_SHARE, pricing: currentPricing },
      { share: ROUTING_SHARE, pricing: routingCandidate },
    ];
    modelRoutingSavings = currentBase.total - routingCost;
    const qualityTier = routingCandidate.qualityTiers[workload.task] as QualityTier;
    selectedOptimization = {
      type: "routing",
      provider: routingCandidate.provider,
      model: routingCandidate.model,
      qualityTier,
      reason: getTierReason(workload.task, qualityTier),
    };
  }

  let optimizedMonthlyCost = 0;
  let promptCachingSavings = 0;
  let batchProcessingSavings = 0;
  let committedCapacitySavings = 0;

  for (const segment of segments) {
    const result = calculateSegmentOptimizedCost(workload, segment);
    optimizedMonthlyCost += result.optimized;
    promptCachingSavings += result.promptCachingSavings;
    batchProcessingSavings += result.batchProcessingSavings;
    committedCapacitySavings += result.committedCapacitySavings;
  }

  optimizedMonthlyCost = Math.max(0, optimizedMonthlyCost);
  const monthlySavings = Math.max(
    0,
    currentBase.total - optimizedMonthlyCost
  );

  const appliedLevers: string[] = [];
  if (modelDowngradeSavings > 0 && selectedOptimization) {
    appliedLevers.push(
      "Model downgrade to " +
        selectedOptimization.provider +
        " / " +
        selectedOptimization.model
    );
  }
  if (modelRoutingSavings > 0 && selectedOptimization) {
    appliedLevers.push(
      "Intelligent routing (20% easy request share to " +
        selectedOptimization.provider +
        " / " +
        selectedOptimization.model +
        " assumption)"
    );
  }
  if (promptCachingSavings > 0) appliedLevers.push("Prompt caching");
  if (batchProcessingSavings > 0) appliedLevers.push("Batch processing");
  if (committedCapacitySavings > 0) {
    appliedLevers.push("Committed capacity (20% assumption)");
  }

  return {
    currentMonthlyCost: currentBase.total,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings: calculateAnnualSavings(
      currentBase.total,
      optimizedMonthlyCost
    ),
    appliedLevers,
    selectedOptimization,
    savingsBreakdown: {
      modelDowngrade: modelDowngradeSavings,
      promptCaching: promptCachingSavings,
      batchProcessing: batchProcessingSavings,
      modelRouting: modelRoutingSavings,
      committedCapacity: committedCapacitySavings,
    },
  };
}
