export const GEMINI_INTAKE_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_INPUT_USD_PER_MILLION = 0.3;
export const GEMINI_OUTPUT_USD_PER_MILLION = 2.5;
export const GEMINI_MAX_OUTPUT_TOKENS = 1024;
export const GEMINI_RESERVATION_SAFETY_FACTOR = 2;

export type GeminiUsage = {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
};

export function calculateIntakeReservationUsd(prompt: string): number {
  const maxInputTokens = Buffer.byteLength(prompt, "utf8");
  const upperBound =
    (maxInputTokens * GEMINI_INPUT_USD_PER_MILLION +
      GEMINI_MAX_OUTPUT_TOKENS * GEMINI_OUTPUT_USD_PER_MILLION) /
    1_000_000;

  return (
    Math.ceil(
      upperBound * GEMINI_RESERVATION_SAFETY_FACTOR * 100_000_000
    ) / 100_000_000
  );
}

export function calculateGeminiUsageUsd(
  usage: GeminiUsage | undefined
): number | null {
  if (
    usage?.promptTokenCount === undefined ||
    usage.candidatesTokenCount === undefined ||
    !Number.isFinite(usage.promptTokenCount) ||
    !Number.isFinite(usage.candidatesTokenCount)
  ) {
    return null;
  }

  return (
    (Math.max(0, usage.promptTokenCount) * GEMINI_INPUT_USD_PER_MILLION +
      Math.max(0, usage.candidatesTokenCount) * GEMINI_OUTPUT_USD_PER_MILLION) /
    1_000_000
  );
}
