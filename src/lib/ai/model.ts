import { google } from "@ai-sdk/google";
import { RetryError, wrapLanguageModel, type LanguageModel } from "ai";
import { AiLimitError, requireDailyAiLimit } from "@/lib/rate-limit";

// Gemini's free tier. When the main model is overloaded (it happens at busy hours),
// the lighter one usually still answers, and it's plenty for reading job data.
const models = [google("gemini-flash-latest"), google("gemini-flash-lite-latest")].map((model) =>
  wrapLanguageModel({
    model,
    middleware: {
      specificationVersion: "v4",
      // Runs for every request, so the SDK's retries and the fallback model count too.
      wrapGenerate: async ({ doGenerate }) => {
        await requireDailyAiLimit();
        return doGenerate();
      },
    },
  }),
);

// Never leave someone staring at a spinner: give up on a model after this long.
const TIMEOUT_MS = 45_000;

export function isAiConfigured() {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

export async function withModelFallback<T>(
  run: (model: LanguageModel, abortSignal: AbortSignal) => Promise<T>,
): Promise<T> {
  let lastError: unknown;
  for (const model of models) {
    try {
      return await run(model, AbortSignal.timeout(TIMEOUT_MS));
    } catch (error) {
      // The SDK wraps errors that happen on a retry.
      const cause = RetryError.isInstance(error) ? error.lastError : error;
      if (cause instanceof AiLimitError) throw cause;
      lastError = error;
    }
  }
  throw lastError;
}
