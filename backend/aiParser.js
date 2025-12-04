import OpenAI from "openai";

export const parseTaskFromText = async (transcript) => {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  try {
    const today = new Date().toISOString().split("T")[0];

    const prompt = `Extract task details from this text: "${transcript}"

Return ONLY a JSON object with exactly these fields:
- title: string
- priority: "Low" | "Medium" | "High" | null
- dueDate: ISO date (YYYY-MM-DD) or null
- status: always "To Do"

Rules:
- If unclear, title must be a short clean string.
- Priority keywords: urgent/critical/asap => High, important => Medium
- Handle relative dates like "tomorrow", "next Monday", "in 3 days", "next week".
- Current date for reference: ${today}
- DO NOT return markdown. DO NOT return code fences. ONLY raw JSON.`;

    // ✅ CORRECT API CALL
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // ✅ Fixed model name
      messages: [
        {
          role: "system",
          content: "You are a task parsing assistant. Always return valid JSON only, no markdown."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 200,
      response_format: { type: "json_object" } // Forces JSON response
    });

    const raw = response.choices[0].message.content.trim();

    // Clean any accidental Markdown noise
    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      console.error("❌ JSON parse failed:", cleaned);
      throw new Error("AI returned invalid JSON");
    }

    // HARD VALIDATION (don't trust the model)
    if (
      !parsed ||
      typeof parsed.title !== "string" ||
      !["Low", "Medium", "High", null].includes(parsed.priority) ||
      (parsed.dueDate && isNaN(Date.parse(parsed.dueDate)))
    ) {
      console.error("❌ Validation failed:", parsed);
      throw new Error("AI returned malformed data");
    }

    return {
      success: true,
      data: parsed,
    };

  } catch (error) {
    console.error("AI Parsing Error:", error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};