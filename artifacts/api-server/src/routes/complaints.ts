import { Router } from "express";
import { callGeminiJson } from "../lib/gemini";

const router = Router();

interface ComplaintAnalysis {
  department: string;
  category: string;
  priority: "Normal" | "Urgent" | "Emergency";
  summary: string;
  suggestedAction: string;
  estimatedResolution: string;
  escalationPath: string;
}

router.post("/complaints/analyze", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
    return;
  }

  const { subject, description, language = "English" } = req.body ?? {};
  if (!subject || !description) {
    res.status(400).json({ error: "subject and description are required" });
    return;
  }

  const prompt = `
You are Smart Bharat AI, an expert on Indian civic grievance redressal.

A citizen has submitted the following complaint:

Subject: ${subject}
Description: ${description}

Analyze this complaint and produce a structured report. Respond entirely in ${language} (keep JSON keys in English; translate all values to ${language}).

Return a JSON object with this exact structure:
{
  "department": "<most appropriate government department, e.g. 'Municipal Corporation', 'PWD', 'DISCOM', 'Police', 'Water Board'>",
  "category": "<specific category of the issue, e.g. 'Pothole Repair', 'Garbage Collection', 'Power Outage', 'Water Supply'>",
  "priority": "<exactly one of: Normal, Urgent, Emergency>",
  "summary": "<concise 2–3 sentence professional summary of the complaint>",
  "suggestedAction": "<specific actionable steps the citizen should take, including portal/helpline if relevant>",
  "estimatedResolution": "<realistic time estimate, e.g. '5–7 working days'>",
  "escalationPath": "<who to escalate to if not resolved, e.g. 'District Collector / Grievance Cell'>",
}

Priority guide: Normal = routine civic issue; Urgent = public safety risk or essential service failure; Emergency = immediate danger to life or property.
`.trim();

  try {
    const result = await callGeminiJson<ComplaintAnalysis>(prompt, apiKey);
    if (!result?.department || !result?.summary) {
      throw new Error("Invalid response structure from AI");
    }
    res.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI service error";
    console.error("[complaints/analyze]", msg);
    res.status(503).json({
      error: "AI analysis temporarily unavailable.",
    });
  }
});

export default router;
