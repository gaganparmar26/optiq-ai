import { describe, expect, it } from "vitest";
import {
  calculateGeminiUsageUsd,
  calculateIntakeReservationUsd,
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_INPUT_USD_PER_MILLION,
  GEMINI_OUTPUT_USD_PER_MILLION,
  GEMINI_RESERVATION_SAFETY_FACTOR,
} from "../intake-budget";

describe("Gemini intake budget", () => {
  it("reserves enough for the bounded input and maximum output", () => {
    const prompt = "x".repeat(5000);
    const reservation = calculateIntakeReservationUsd(prompt);
    const upperBound =
      (5000 * GEMINI_INPUT_USD_PER_MILLION +
        GEMINI_MAX_OUTPUT_TOKENS * GEMINI_OUTPUT_USD_PER_MILLION) /
      1_000_000;

    expect(reservation).toBeGreaterThanOrEqual(
      upperBound * GEMINI_RESERVATION_SAFETY_FACTOR
    );
  });

  it("uses UTF 8 byte length when calculating the reservation", () => {
    const unicodePrompt = "😀".repeat(100);
    const asciiPrompt = "a".repeat(100);

    expect(calculateIntakeReservationUsd(unicodePrompt)).toBeGreaterThan(
      calculateIntakeReservationUsd(asciiPrompt)
    );
  });

  it("calculates actual cost from provider usage metadata", () => {
    expect(
      calculateGeminiUsageUsd({
        promptTokenCount: 1000,
        candidatesTokenCount: 500,
      })
    ).toBeCloseTo(
      (1000 * 0.3 + 500 * 2.5) / 1_000_000
    );
  });

  it("includes thinking tokens in billable Gemini output", () => {
    expect(
      calculateGeminiUsageUsd({
        promptTokenCount: 1000,
        candidatesTokenCount: 500,
        thoughtsTokenCount: 200,
      })
    ).toBeCloseTo((1000 * 0.3 + 700 * 2.5) / 1_000_000);
  });

  it("returns null when provider usage data is missing", () => {
    expect(calculateGeminiUsageUsd(undefined)).toBeNull();
    expect(calculateGeminiUsageUsd({ promptTokenCount: 100 })).toBeNull();
  });

  it("does not calculate negative usage cost", () => {
    expect(
      calculateGeminiUsageUsd({
        promptTokenCount: -100,
        candidatesTokenCount: -50,
      })
    ).toBe(0);
  });
});
