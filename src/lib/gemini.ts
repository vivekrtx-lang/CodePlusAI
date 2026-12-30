import { GoogleGenAI, Type } from "@google/genai";

// AI ko batana ki hume exact kis JSON format mein jawab chahiye
const reviewResponseSchema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.NUMBER,
      description: "Overall rating out of 100 based on quality, clarity, and best practices.",
    },
    roast: {
      type: Type.STRING,
      description: "A short, witty, honest 1-2 line roast of the code or resume.",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 specific things done well.",
    },
    weaknesses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 specific bugs, gaps, or issues found.",
    },
    fixes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 actionable improvements or fixes to apply immediately.",
    },
    interviewQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 interview questions based directly on this code or resume.",
    },
  },
  required: ["score", "roast", "strengths", "weaknesses", "fixes", "interviewQuestions"],
};

export async function generateReview(
  type: "code" | "resume",
  content: string,
  language?: string
) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  // Temporary debug log (sirf first 6 chars aur length dikhayega)
  console.log("KEY CHECK:", apiKey?.slice(0, 6), "Length:", apiKey?.length);

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY missing in .env");
  }

  // Gemini client initialize karna
  const ai = new GoogleGenAI({ apiKey });

  const rolePrompt =
    type === "code"
      ? `You are a sharp senior software engineer reviewing ${language || "a"} code snippet. Be brutally honest yet helpful.`
      : `You are a strict tech recruiter reviewing a software engineering resume. Be brutally honest yet helpful.`;

  const prompt = `${rolePrompt}\n\nAnalyze the following ${type} and return a structured review:\n\n${content}`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: reviewResponseSchema,
    },
  });

  if (!response.text) {
    throw new Error("AI ne khaali response bheja.");
  }

  return JSON.parse(response.text);
}

