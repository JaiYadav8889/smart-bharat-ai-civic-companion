import { Router } from "express";
import { callGeminiJson } from "../lib/gemini";

const router = Router();

interface ChecklistItem {
  label: string;
}
interface ChecklistGroup {
  name: string;
  items: ChecklistItem[];
}
interface ChecklistResult {
  title: string;
  authority: string;
  time: string;
  fee: string;
  groups: ChecklistGroup[];
}

router.post("/documents", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
    return;
  }

  const { serviceId, serviceName, language = "English" } = req.body ?? {};
  if (!serviceId || !serviceName) {
    res.status(400).json({ error: "serviceId and serviceName are required" });
    return;
  }

  const prompt = `
You are Smart Bharat AI, an expert on Indian government document requirements.

Generate a complete, accurate document checklist for: "${serviceName}" (service ID: ${serviceId}) in India.

Respond entirely in ${language} (keep JSON keys in English; translate all label values and group names to ${language}).

Return a JSON object with this exact structure:
{
  "title": "<official name of the service/application>",
  "authority": "<issuing authority name>",
  "time": "<typical processing time, e.g. '7-15 Working Days'>",
  "fee": "<official fee in INR, e.g. '₹1,500'>",
  "groups": [
    {
      "name": "<document category name, e.g. 'Identity Proof (Any 1)'>",
      "items": [
        { "label": "<specific document name with any important notes in parentheses>" }
      ]
    }
  ]
}

Include 3–5 document groups. Each group should have 2–5 items. Be accurate and specific to current Indian government requirements.
`.trim();

  try {
    const result = await callGeminiJson<ChecklistResult>(prompt, apiKey);
    if (!result?.title || !Array.isArray(result?.groups)) {
      throw new Error("Invalid response structure from AI");
    }
    res.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI service error";
    console.error("[documents]", msg);
    const isOverload =
      msg.includes("503") || msg.includes("high demand") || msg.includes("RESOURCE_EXHAUSTED");
    res.status(503).json({
      error: isOverload
        ? "The AI service is temporarily busy. Please try again in a moment."
        : "Failed to generate document checklist. Please try again.",
    });
  }
});

export default router;
