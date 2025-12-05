import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelName = 'gemini-2.5-flash';

export const generatePillars = async (mainGoal: string): Promise<string[]> => {
  if (!mainGoal) return [];
  if (!apiKey) {
    console.error("API Key not found");
    throw new Error("API Key is missing. Please set it in the environment.");
  }

  const prompt = `
    I am using the Harada Method (Mandala Chart) to achieve a goal.
    My main central goal is: "${mainGoal}".
    Please generate 8 distinct, single-word or short-phrase "Pillars" (sub-goals) needed to achieve this.
    Similar to how Shohei Ohtani used "Control", "Speed", "Mental Strength", "Humanity", etc.
    Return strictly a JSON array of 8 strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const text = response.text;
    if (!text) return [];

    const pillars = JSON.parse(text);
    return pillars.slice(0, 8); // Ensure exactly 8
  } catch (error) {
    console.error("Error generating pillars:", error);
    throw error;
  }
};

export const generateTasks = async (mainGoal: string, pillarTitle: string): Promise<string[]> => {
  if (!mainGoal || !pillarTitle) return [];
  if (!apiKey) {
    console.error("API Key not found");
    throw new Error("API Key is missing.");
  }

  const prompt = `
    I am using the Harada Method (Mandala Chart).
    My Main Goal is: "${mainGoal}".
    One of my 8 pillars for success is: "${pillarTitle}".
    Please generate 8 specific, actionable daily routines or concrete tasks I can do to improve in "${pillarTitle}".
    Examples: "Read 10 pages", "Pick up trash", "Greet everyone loudly".
    Return strictly a JSON array of 8 strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const text = response.text;
    if (!text) return [];

    const tasks = JSON.parse(text);
    return tasks.slice(0, 8);
  } catch (error) {
    console.error("Error generating tasks:", error);
    throw error;
  }
};