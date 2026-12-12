import {
  calculateCatalogWorkloadCost,
  type CostWorkload,
  type WorkloadCostResult,
} from "./cost-engine";
import { getModelPricing } from "./pricing-catalog";
import { recommendModels, type ModelRecommendation } from "./recommendation-engine";
import type { ValidatedWorkload } from "./workload-schema";

export type PublicReportLine = {
  id: number;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  selectedOptimization: WorkloadCostResult["selectedOptimization"];
  appliedLevers: string[];
  savingsBreakdown: WorkloadCostResult["savingsBreakdown"];
  recommendations: ModelRecommendation[];
  pricingCheckedAt: string;
};

export type PublicReportPayload = {
  schemaVersion: 1;
  createdAt: string;
  currency: "USD";
  totals: {
    currentMonthlyCost: number;
    optimizedMonthlyCost: number;
    monthlySavings: number;
    annualSavings: number;
  };
  savingsBreakdown: {
    modelDowngrade: number;
    promptCaching: number;
    batchProcessing: number;
    modelRouting: number;
    committedCapacity: number;
  };
  assumptions: {
    routingEasyRequestSharePct: 20;
    committedCapacityDiscountPct: 20;
    cacheWriteFrequencyPct: 10;
    pricesCheckedOn: string;
  };
  lines: PublicReportLine[];
};

export function buildPublicReportPayload(
  input: ValidatedWorkload[],
  createdAt = new Date().toISOString()
): PublicReportPayload {
  const lines: PublicReportLine[] = input.map((item, index) => {
    const workload: CostWorkload = {
      id: index + 1,
      provider: item.provider,
      model: item.model,
      requests: item.requests,
      inputTokens: item.inputTokens,
      outputTokens: item.outputTokens,
      task: item.task,
      quality: item.quality,
      repeatedPrefix: item.repeatedPrefix,
      batchShare: item.batchShare,
    };

    const result = calculateCatalogWorkloadCost(workload);
    const pricing = getModelPricing(workload.provider, workload.model);

    if (!result || !pricing) {
      throw new Error(
        "Pricing is unavailable for " + workload.provider + " / " + workload.model
      );
    }

    return {
      id: index + 1,
      provider: workload.provider,
      model: workload.model,
      requests: workload.requests,
      inputTokens: workload.inputTokens,
      outputTokens: workload.outputTokens,
      task: workload.task,
      quality: workload.quality,
      currentMonthlyCost: result.currentMonthlyCost,
      optimizedMonthlyCost: result.optimizedMonthlyCost,
      monthlySavings: result.monthlySavings,
      annualSavings: result.annualSavings,
      selectedOptimization: result.selectedOptimization,
      appliedLevers: result.appliedLevers,
      savingsBreakdown: result.savingsBreakdown,
      recommendations: recommendModels(workload, result.currentMonthlyCost),
      pricingCheckedAt: pricing.checkedAt,
    };
  });

  const totals = lines.reduce(
    (value, line) => ({
      currentMonthlyCost: value.currentMonthlyCost + line.currentMonthlyCost,
      optimizedMonthlyCost: value.optimizedMonthlyCost + line.optimizedMonthlyCost,
      monthlySavings: value.monthlySavings + line.monthlySavings,
      annualSavings: value.annualSavings + line.annualSavings,
    }),
    {
      currentMonthlyCost: 0,
      optimizedMonthlyCost: 0,
      monthlySavings: 0,
      annualSavings: 0,
    }
  );

  const savingsBreakdown = lines.reduce(
    (value, line) => ({
      modelDowngrade: value.modelDowngrade + line.savingsBreakdown.modelDowngrade,
      promptCaching: value.promptCaching + line.savingsBreakdown.promptCaching,
      batchProcessing: value.batchProcessing + line.savingsBreakdown.batchProcessing,
      modelRouting: value.modelRouting + line.savingsBreakdown.modelRouting,
      committedCapacity: value.committedCapacity + line.savingsBreakdown.committedCapacity,
    }),
    {
      modelDowngrade: 0,
      promptCaching: 0,
      batchProcessing: 0,
      modelRouting: 0,
      committedCapacity: 0,
    }
  );

  const priceDates = lines.map((line) => line.pricingCheckedAt).sort();
  const pricesCheckedOn = priceDates.at(-1) || "unknown";

  return {
    schemaVersion: 1,
    createdAt,
    currency: "USD",
    totals,
    savingsBreakdown,
    assumptions: {
      routingEasyRequestSharePct: 20,
      committedCapacityDiscountPct: 20,
      cacheWriteFrequencyPct: 10,
      pricesCheckedOn,
    },
    lines,
  };
}
