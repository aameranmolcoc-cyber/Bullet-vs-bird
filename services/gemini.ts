
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getBirdWisdom(score: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The player just scored ${score} points in a bird-dodging-bullets game. Give them a one-sentence witty or motivational "Bird Wisdom" tip or pun. Keep it short and funny.`,
      config: {
        temperature: 0.8,
        maxOutputTokens: 60,
      }
    });
    return response.text || "Keep your feathers up! You'll soar higher next time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Don't count your chickens before they dodge!";
  }
}
