import { GoogleGenAI } from "@google/genai";
import { GeminiResponse } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Sends a prompt and optional image to Gemini to generate/edit content.
 * Uses 'gemini-2.5-flash-image' (Nano Banana) as requested.
 */
export const sendMessageToGemini = async (
  prompt: string,
  base64Image?: string,
  mimeType: string = 'image/jpeg'
): Promise<GeminiResponse> => {
  try {
    const parts: any[] = [];

    // If there is an input image (user uploaded one to edit/analyze)
    if (base64Image) {
      // Remove header if present (e.g., "data:image/jpeg;base64,")
      const cleanBase64 = base64Image.includes('base64,') 
        ? base64Image.split('base64,')[1] 
        : base64Image;

      parts.push({
        inlineData: {
          data: cleanBase64,
          mimeType: mimeType,
        },
      });
    }

    // Add text prompt
    parts.push({
      text: prompt,
    });

    // Using gemini-2.5-flash-image (Nano Banana)
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
    });

    let textResponse = '';
    let generatedImage = undefined;

    // Parse response parts
    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.text) {
          textResponse += part.text;
        }
        if (part.inlineData) {
          // The model returned an edited/generated image
          generatedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    return {
      text: textResponse || "Processamento concluído.",
      generatedImage,
    };

  } catch (error) {
    console.error("Error calling Gemini:", error);
    throw error;
  }
};