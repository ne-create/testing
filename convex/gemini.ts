import { GoogleGenerativeAI } from "@google/generative-ai";

// Get API key from Convex environment
const API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
if (!API_KEY) {
  throw new Error(
    "Missing GOOGLE_GENERATIVE_AI_API_KEY environment variable in Convex config. Run: npx convex env set GOOGLE_GENERATIVE_AI_API_KEY your-api-key"
  );
}

export const genAI = new GoogleGenerativeAI(API_KEY);
