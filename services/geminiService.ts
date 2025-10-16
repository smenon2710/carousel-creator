
import { GoogleGenAI, Type } from "@google/genai";
import { CarouselSlideData } from '../types';
import { MAX_SLIDES } from '../constants';

// Fix: Per guidelines, initialize AI client directly with environment variable and assume it's present.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    slides: {
      type: Type.ARRAY,
      description: `An array of carousel slides. Maximum ${MAX_SLIDES} slides.`,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "A short, catchy title for the slide (max 10 words).",
          },
          content: {
            type: Type.STRING,
            description: "The main text content for the slide. Should be concise, engaging, and easy to read (max 40 words).",
          },
          image_prompt: {
            type: Type.STRING,
            description: "A detailed, descriptive prompt for an AI image generator (like Midjourney or DALL-E) to create a relevant, visually appealing, and abstract/metaphorical image for this slide.",
          },
        },
        required: ["title", "content", "image_prompt"],
      },
    },
  },
  required: ["slides"],
};


export const generateCarouselContent = async (topic: string): Promise<CarouselSlideData[]> => {
  // Fix: Refactor to use systemInstruction for better prompt structure per guidelines.
  const systemInstruction = `
    You are an expert social media strategist specializing in creating viral-worthy Instagram carousels.
    Your task is to take a given topic or text and break it down into a series of highly engaging, informative, and visually appealing carousel slides.

    **Instructions:**
    1.  Generate a sequence of carousel slides based on the provided topic.
    2.  The total number of slides should be between 3 and ${MAX_SLIDES}.
    3.  The first slide should be a hook with a compelling title to grab attention.
    4.  The middle slides should provide value, insights, steps, or key points.
    5.  The last slide should be a call to action or a summary.
    6.  Ensure the content for each slide is concise and easy to digest.
    7.  For each slide, create a title, the main content, and a descriptive AI image prompt.
    8.  The image prompt should suggest an aesthetically pleasing, professional, and modern visual style. Avoid generic or stock-photo-like descriptions.
    9.  Return the output in the specified JSON format.
  `;

  const userPrompt = `**Topic/Text:** "${topic}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
        topP: 0.9,
      },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);

    if (parsedJson.slides && Array.isArray(parsedJson.slides)) {
      return parsedJson.slides.slice(0, MAX_SLIDES);
    }

    throw new Error("Invalid response format from AI.");
  } catch (error) {
    console.error("Error generating content:", error);
    throw new Error("Failed to generate carousel content from the AI service.");
  }
};
