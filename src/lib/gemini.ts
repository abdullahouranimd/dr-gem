import { GoogleGenAI } from "@google/genai";

// Initialization with lazy loading check
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

export const ai = getAI();
export const RESEARCH_MODEL = "gemini-3.1-pro-preview";
