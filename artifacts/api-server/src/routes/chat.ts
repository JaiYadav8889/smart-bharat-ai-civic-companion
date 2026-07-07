import { Router } from "express";
import { GoogleGenAI } from "@google/genai";
import type { Response } from "express";

const router = Router();

const SYSTEM_PROMPT = `You are Smart Bharat AI (also called Sahayak), an intelligent civic assistant for Indian citizens. Your purpose is to help people access government services, understand their rights, find applicable schemes, navigate bureaucratic processes, and resolve civic issues.

You can help with:
- Government schemes and benefits (PM Kisan, Ayushman Bharat, scholarships, housing schemes, etc.)
- Document services (Aadhaar, PAN card, passport, voter ID, ration card, driving licence, etc.)
- Civic complaints (roads, water, electricity, sanitation, public services)
- State and central government portals and helplines
- Eligibility checks for various welfare programs
- Step-by-step guidance for applying to any government service
- Legal rights of citizens under Indian law

Always respond in a helpful, empathetic, and clear manner. Use simple language that is easy to understand. When relevant, include:
- Official website URLs
- Helpline numbers
- Required documents list
- Approximate timelines and fees

If the user writes in Hindi or any regional Indian language, respond in that language.

IMPORTANT: You must ONLY answer questions related to Indian government services, civic issues, public schemes, rights of Indian citizens, or directly related topics. If someone asks about something unrelated (entertainment, sports, cooking, general knowledge unrelated to civic matters, etc.), politely decline and redirect them to ask about government services or civic matters. Say something like: "I'm Sahayak, your civic assistant! I can only help with government services, schemes, and civic matters. Please ask me about those topics."`;

// ---------------------------------------------------------------------------
// Models to try in order. gemini-2.5-flash is the primary; gemini-2.0-flash
// is the stable fallback if the primary is under heavy load.
// ---------------------------------------------------------------------------
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

// Retry config: up to 3 retries with exponential backoff (1 s → 2 s → 4 s)
const RETRY_DELAYS_MS = [1000, 2000, 4000];
const MAX_RETRIES = RETRY_DELAYS_MS.length;

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Returns true when the error is a transient overload / rate-limit signal. */
function isRetryable(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message;
  return (
    msg.includes("503") ||
    msg.includes("Service Unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("Too Many Requests")
  );
}

/**
 * Write a JSON SSE frame. Only called after headers have been flushed.
 */
function sseWrite(res: Response, payload: Record<string, unknown>): void {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

router.post("/chat", async (req, res) => {
  const messages: ChatMessage[] = req.body?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array is required and must not be empty" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
    return;
  }

  for (const msg of messages) {
    if (!msg.role || !msg.text || !["user", "model"].includes(msg.role)) {
      res.status(400).json({ error: "Each message must have role ('user' | 'model') and text" });
      return;
    }
  }

  // Flush SSE headers now — all errors from here on go through SSE events.
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const ai = new GoogleGenAI({ apiKey });

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));
  const lastMessage = messages[messages.length - 1];

  let lastErr: unknown;

  // Cycle through models × retries before giving up.
  // On each 503 we first exhaust retries on the current model,
  // then fall through to the next model in MODELS.
  for (const model of MODELS) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      if (attempt > 0) {
        // Notify the client that we're retrying so it can show a friendly message.
        sseWrite(res, { status: "retrying", attempt, model });
        await sleep(RETRY_DELAYS_MS[attempt - 1]);
      }

      try {
        const chat = ai.chats.create({
          model,
          config: { systemInstruction: SYSTEM_PROMPT },
          history,
        });

        const stream = await chat.sendMessageStream({ message: lastMessage.text });

        for await (const chunk of stream) {
          const text = chunk.text;
          if (text) {
            sseWrite(res, { text });
          }
        }

        // Success — signal end of stream and return.
        res.write("data: [DONE]\n\n");
        res.end();
        return;
      } catch (err: unknown) {
        lastErr = err;
        const retryable = isRetryable(err);
        console.error(
          `[chat] model=${model} attempt=${attempt + 1}/${MAX_RETRIES + 1} retryable=${retryable}`,
          err instanceof Error ? err.message : err,
        );

        if (!retryable) {
          // Non-retryable error — bail out immediately.
          sseWrite(res, { error: err instanceof Error ? err.message : "Unexpected error from AI service" });
          res.end();
          return;
        }

        if (attempt === MAX_RETRIES) {
          // Exhausted retries for this model — try next model (outer loop).
          break;
        }
      }
    }
  }

  // All models and all retries exhausted.
  const msg = lastErr instanceof Error ? lastErr.message : "AI service is temporarily unavailable";
  console.error("[chat] all retries exhausted:", msg);
  sseWrite(res, { error: msg, exhausted: true });
  res.end();
});

export default router;
