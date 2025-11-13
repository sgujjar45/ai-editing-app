import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const editImageWithGemini = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    if (!response.candidates || response.candidates.length === 0) {
      if (response.promptFeedback?.blockReason) {
        return Promise.reject(new Error(`Request was blocked for safety reasons: ${response.promptFeedback.blockReason}. Please modify your prompt or image.`));
      }
      throw new Error("The AI did not return a response. This may be due to the content policy.");
    }
    
    const candidate = response.candidates[0];

    if (candidate.finishReason && candidate.finishReason !== 'STOP') {
      throw new Error(`Image generation failed. Reason: ${candidate.finishReason}. Please adjust your prompt or try again.`);
    }

    for (const part of candidate.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    throw new Error("The AI response did not contain an image. It might have been filtered due to the content policy.");

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unexpected error occurred while communicating with the AI. Please check the console for details.");
  }
};

export const generateImageWithImagen = async (
  prompt: string,
  aspectRatio: string
): Promise<string | null> => {
  try {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      // Assuming the response structure might have feedback similar to generateContent
      // This part is speculative and might need adjustment based on actual API response for blocked content.
      // @ts-ignore
      if (response.promptFeedback?.blockReason) {
        // @ts-ignore
        return Promise.reject(new Error(`Request was blocked for safety reasons: ${response.promptFeedback.blockReason}. Please modify your prompt.`));
      }
      throw new Error("The AI did not return an image. This may be due to the content policy.");
    }

    const image = response.generatedImages[0];
    if (image.image.imageBytes) {
      return image.image.imageBytes;
    }
    
    throw new Error("The AI response did not contain valid image data.");

  } catch (error) {
    console.error("Error calling Imagen API:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unexpected error occurred while generating the image. Please check the console for details.");
  }
};
