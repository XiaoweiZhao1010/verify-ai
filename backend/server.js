import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";

dotenv.config();
const app = express();
app.use(morgan(":method :url :status :response-time ms"));
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-Requested-With,Content-type"
  );
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PORT = process.env.PORT || 5050;

if (!GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set in environment variables.");
  process.exit(1);
}
app.post("/verify", async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }
  try {
    const prompt = `You are an objective, world-class fact-checker. Your task is to verify the following claim using Google Search:

    Claim: ${query}

    Instructions:
    1. Use the 'googleSearch' tool to find reliable information.
    2. Start your response with a clear Markdown header indicating the verdict. Use one of these exact formats:
     - # ✅ TRUE
     - # ❌ FALSE
     - # ⚠️ MISLEADING
     - # ❓ UNVERIFIED / COMPLEX
     - # ℹ️ EXPLANATION (if it's not a claim but a request for info)
    3. Provide a concise summary (2-3 sentences).
    4. Provide an "Evidence" section with bullet points.
    5. Maintain a neutral, professional tone.
    6. Do NOT return JSON; return formatted Markdown.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              "role": "user",
              "parts": [{ "text": prompt }],
            },
          ],
          generationConfig: {
            "temperature": 0.3,
          },
          tools: [{ googleSearch: {} }],
        }),
      }
    );
    const data = await response.json();

    if (data.error) {
      console.error("Gemini API error:", data.error);
      return res.status(500).json({ error: "Error from Gemini API" });
    }
    const text =
      data.candidates[0].content.parts[0].text || "No response generated.";
    const sources = [];
    const groundingChunks =
      data.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    if (groundingChunks) {
      groundingChunks.forEach((chunk) => {
        if (chunk.web) {
          sources.push({ title: chunk.web.title, uri: chunk.web.uri });
        }
      });
    }
    // Deduplicate sources based on URI
    const uniqueSources = sources.filter(
      (source, index, self) =>
        index === self.findIndex((s) => s.uri === source.uri)
    );
    const result = { text, sources: uniqueSources };

    return res.json(result);
  } catch (error) {
    console.error("Error during verification:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
