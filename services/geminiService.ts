// import { GoogleGenAI } from "@google/genai";
// import { VerificationResponse, GroundingSource } from "../types";

// const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// /**
//  * Verifies a claim using Gemini 2.5 Flash with Google Search Grounding.
//  */
// export const verifyClaim = async (claim: string): Promise<VerificationResponse> => {
//   try {
//     const model = 'gemini-2.5-flash';

//     const prompt = `
//       You are an objective, world-class fact-checker. Your task is to verify the following claim or text using Google Search.

//       Claim to verify: "${claim}"

//       Instructions:
//       1. Use the 'googleSearch' tool to find reliable, up-to-date information.
//       2. Start your response with a clear Markdown header indicating the verdict. Use one of these exact formats:
//          - # ✅ TRUE
//          - # ❌ FALSE
//          - # ⚠️ MISLEADING
//          - # ❓ UNVERIFIED / COMPLEX
//          - # ℹ️ EXPLANATION (if it's not a claim but a request for info)
//       3. Follow the header with a concise summary paragraph (2-3 sentences).
//       4. Provide a "Evidence" section with bullet points detailing the findings.
//       5. Maintain a neutral, professional tone.
//       6. Do NOT return JSON. Return formatted Markdown.
//     `;

//     const response = await ai.models.generateContent({
//       model: model,
//       contents: prompt,
//       config: {
//         tools: [{ googleSearch: {} }],
//         temperature: 0.3, // Low temperature for more factual responses
//       },
//     });

//     const text = response.text || "No response generated.";

//     // Extract grounding chunks (sources)
//     const sources: GroundingSource[] = [];
//     const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

//     if (groundingChunks) {
//       groundingChunks.forEach((chunk: any) => {
//         if (chunk.web) {
//           sources.push({
//             uri: chunk.web.uri,
//             title: chunk.web.title,
//           });
//         }
//       });
//     }

//     // Deduplicate sources based on URI
//     const uniqueSources = sources.filter((source, index, self) =>
//       index === self.findIndex((t) => (
//         t.uri === source.uri
//       ))
//     );

//     return {
//       text,
//       sources: uniqueSources,
//     };

//   } catch (error: any) {
//     console.error("Verification failed:", error);
//     throw new Error(error.message || "Failed to verify claim.");
//   }
// };
import { VerificationResponse } from "../types";

export const verifyClaim = async (
  query: string
): Promise<VerificationResponse> => {
  const response = await fetch("http://localhost:5050/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  const data: VerificationResponse = await response.json();
  return data;
};
