# Pricing Sources

Project: Optiq AI
Last reviewed: 2026-12-12
Currency: USD
Pricing unit: USD per 1 million tokens

All model prices must be checked against the official provider
pricing page before being added to the application database.

## 1. OpenAI

Official pricing:
https://developers.openai.com/api/docs/pricing

Pricing fields to verify:
- Standard input price
- Standard output price
- Cached input price
- Cache write price, where applicable
- Batch input and output prices
- Model availability and context limits

## 2. Anthropic

Official pricing:
https://platform.claude.com/docs/en/about-claude/pricing

Pricing fields to verify:
- Standard input price
- Standard output price
- Cache write price
- Cache read price
- Batch pricing
- Model availability and context limits

## 3. Google Gemini

Official pricing:
https://ai.google.dev/gemini-api/docs/pricing

Pricing fields to verify:
- Standard input price
- Standard output price
- Context caching price
- Batch pricing
- Effective dates for announced price changes
- Model availability and context limits

## 4. Mistral

Official pricing:
https://docs.mistral.ai/inference/pricing

Pricing fields to verify:
- Standard input price
- Standard output price
- Cached input price, where applicable
- Model availability

## 5. DeepSeek

Official pricing:
https://api-docs.deepseek.com/quick_start/pricing

Pricing fields to verify:
- Input cache hit price
- Input cache miss price
- Output price
- Peak and off-peak rates
- Model availability

## 6. Groq

Official pricing:
https://console.groq.com/docs/models

Official documentation:
https://console.groq.com/docs

Pricing fields to verify:
- Hosted model input price
- Hosted model output price
- Model availability
- Rate limits and context limits

## Pricing Methodology

- Use official provider prices, not third-party estimates.
- Record input and output prices separately.
- Record cached input and cache write prices separately.
- Do not assume every provider supports prompt caching.
- Do not assume every provider supports batch pricing.
- Record the date each individual price was verified.
- Record effective dates for scheduled price changes.
- Keep provider list pricing separate from Meterline's assumed
  20% committed capacity discount.
- Never treat an unknown price as zero.
- Never invent missing prices.

## Verification Status

This file records official pricing source locations.
Individual model prices must be verified and documented before
they are used in the Cost Engine.


## Additional verified models added on 2026-12-12

Prices are USD per 1 million tokens. DeepSeek direct API uses peak hour rates as a conservative estimate. Off peak rates are half.

| Provider | Model ID | Input | Cached input | Output | Official source |
|---|---|---:|---:|---:|---|
| DeepSeek | `deepseek-flash` | $0.30 | $0.006 | $1.20 | https://api-docs.deepseek.com/quick_start/pricing/ |
| DeepSeek | `deepseek-v4-pro` | $1.32 | $0.044 | $3.96 | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | `openai/gpt-oss-20b` | $0.17 | $0.09 | $0.36 | https://console.groq.com/docs/model/openai/gpt-oss-20b |
| Groq | `openai/gpt-oss-120b` | $0.33 | Not listed | $0.71 | https://console.groq.com/docs/models |
| Together AI | `deepseek-ai/DeepSeek-V4.1-Flash-1017` | $0.30 | $0.006 | $1.20 | https://www.together.ai/models/deepseek-v4-1-flash-1017 |
| Together AI | `MiniMaxAI/MiniMax-M3.1-Flash` | $0.15 | $0.015 | $0.60 | https://www.together.ai/models/minimax-m3-1-flash |
| Together AI | `zai-org/GLM-5.3-Flash` | $0.15 | $0.03 | $0.50 | https://www.together.ai/models/glm-5-3-flash |

These are pricing records only. No benchmark score or quality equivalence is inferred from price.
