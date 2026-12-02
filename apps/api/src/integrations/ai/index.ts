import { env } from "../../config/env";
import { AIProvider } from "./types";
import { GeminiProvider } from "./geminiProvider";
import { FallbackProvider } from "./fallbackProvider";

export function getAIProvider(): AIProvider {
  if (env.aiProvider === "gemini" && env.geminiApiKey) {
    return new GeminiProvider();
  }
  return new FallbackProvider();
}
