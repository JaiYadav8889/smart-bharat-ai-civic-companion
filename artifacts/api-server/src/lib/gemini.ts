import { GoogleGenAI } from "@google/genai";

// Models tried in order; falls back on repeated 503/429.
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];
const RETRY_DELAYS_MS = [1000, 2000, 4000];

function isRetryable(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const m = err.message;
  return (
    m.includes("503") ||
    m.includes("Service Unavailable") ||
    m.includes("high demand") ||
    m.includes("overloaded") ||
    m.includes("429") ||
    m.includes("RESOURCE_EXHAUSTED") ||
    m.includes("Too Many Requests")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** Strip markdown code fences Gemini sometimes wraps JSON in. */
function extractJson(raw: string): string {
  const m = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  return m ? m[1].trim() : raw.trim();
}

/**
 * Call Gemini with retry + model fallback, parse response as JSON.
 * `systemInstruction` defaults to a strict JSON-only instruction.
 */
export async function callGeminiJson<T>(
  userPrompt: string,
  apiKey: string,
  systemInstruction = "You are a JSON API. Return ONLY valid JSON — no markdown, no explanations, no code blocks.",
): Promise<T> {
  let lastErr: unknown;

  for (const model of MODELS) {
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
      if (attempt > 0) {
        await sleep(RETRY_DELAYS_MS[attempt - 1]);
      }
      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
          contents: userPrompt,
        });
        const text = response.text ?? "";
        return JSON.parse(extractJson(text)) as T;
      } catch (err) {
        lastErr = err;
        console.error(
          `[gemini] model=${model} attempt=${attempt + 1} retryable=${isRetryable(err)}`,
          err instanceof Error ? err.message : err,
        );
        if (!isRetryable(err)) throw err;
        if (attempt === RETRY_DELAYS_MS.length) break; // try next model
      }
    }
  }

  throw lastErr ?? new Error("Gemini unavailable after all retries");
}
