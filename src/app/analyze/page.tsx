
const modelOptions: Record<string, string[]> = {
  OpenAI: [
    "gpt-6.3-astra",
    "gpt-6.2-sol",
    "gpt-6-luna",
    "gpt-5.4-mini",
  ],

  Anthropic: [
    "claude-opus-5-5",
    "claude-sonnet-5-5",
    "claude-haiku-5-5",
  ],

  "Google Gemini": [
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ],

  Mistral: [
    "mistral-large-4-0",
    "mistral-small-2603",
    "ministral-3b-2512",
  ],

  DeepSeek: [
    "deepseek-v4-pro",
    "deepseek-flash",
  ],

  Groq: [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
  ],

  "Together AI": [
    "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    "MiniMaxAI/MiniMax-M3.1-Flash",
    "zai-org/GLM-5.3-Flash",
  ],
};
