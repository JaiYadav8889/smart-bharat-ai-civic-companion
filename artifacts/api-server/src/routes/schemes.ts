import { Router } from "express";
import { callGeminiJson } from "../lib/gemini";

const router = Router();

interface SchemeResult {
  id: number;
  title: string;
  level: string;
  category: string;
  description: string;
  benefit: string;
  eligibility: string;
  docs: string[];
  applicationProcess: string;
  applyUrl: string;
}

router.post("/schemes", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
    return;
  }

  const { state, age, gender, occupation, income, category, language = "English" } = req.body ?? {};

  const prompt = `
You are Smart Bharat AI, an expert on Indian government welfare schemes.

Citizen profile:
- State/UT: ${state || "Not specified"}
- Age: ${age || "Not specified"}
- Gender: ${gender || "Not specified"}
- Occupation: ${occupation || "Not specified"}
- Annual Family Income: ${income || "Not specified"}
- Social Category: ${category || "Not specified"}

Recommend 5–8 government schemes this citizen is most likely eligible for. Include both Central and State schemes where applicable.

Respond entirely in ${language} (keep JSON keys in English; translate all values/descriptions to ${language}).

Return a JSON object with this exact structure:
{
  "schemes": [
    {
      "id": 1,
      "title": "<scheme name>",
      "level": "Central" or "State",
      "category": "<one of: Agriculture, Housing, Financial, Education, Health, Business, Social Welfare, Women & Child, Infrastructure>",
      "description": "<2–3 sentence description>",
      "benefit": "<key benefit in one line, include amounts where applicable>",
      "eligibility": "<eligibility criteria in 1–2 sentences>",
      "docs": ["<doc1>", "<doc2>"],
      "applicationProcess": "<step-by-step process in 3–5 steps>",
      "applyUrl": "<official government URL, e.g. https://pmkisan.gov.in>"
    }
  ]
}
`.trim();

  try {
    const result = await callGeminiJson<{ schemes: SchemeResult[] }>(prompt, apiKey);
    const schemes = Array.isArray(result?.schemes) ? result.schemes : [];
    // Ensure numeric IDs
    const numbered = schemes.map((s, i) => ({ ...s, id: i + 1 }));
    res.json({ schemes: numbered });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI service error";
    console.error("[schemes]", msg);
    const isOverload =
      msg.includes("503") || msg.includes("high demand") || msg.includes("RESOURCE_EXHAUSTED");
    res.status(503).json({
      error: isOverload
        ? "The AI service is temporarily busy. Please try again in a moment."
        : "Failed to generate scheme recommendations. Please try again.",
    });
  }
});

export default router;
