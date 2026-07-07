import { Router } from "express";
import { GoogleGenAI } from "@google/genai";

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

interface ChatMessage {
  role: "user" | "model";
  text: string;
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

  // Validate messages
  for (const msg of messages) {
    if (!msg.role || !msg.text || !["user", "model"].includes(msg.role)) {
      res.status(400).json({ error: "Each message must have role ('user' | 'model') and text" });
      return;
    }
  }

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Build history (all messages except the last one)
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const lastMessage = messages[messages.length - 1];

    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
      history,
    });

    const stream = await chat.sendMessageStream({ message: lastMessage.text });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        // SSE format: data: <payload>\n\n
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    // Signal end of stream
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    // If headers already sent, write error as SSE event
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    } else {
      res.status(500).json({ error: message });
    }
  }
});

export default router;
