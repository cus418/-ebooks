
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { ResearchResult, Source } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates immersive, detailed, and sensory-rich text based on a user prompt.
 * @param prompt The user's prompt for content generation.
 * @returns The generated text as a string.
 */
export const generateDescriptiveText = async (prompt: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction: "You are a creative writing assistant. Your goal is to expand upon user prompts to create immersive, detailed, and sensory-rich text for a book. Focus on vivid descriptions, emotions, and atmosphere. Do not include any titles, headers, or markdown formatting unless specifically asked to. Just return the creative text itself.",
          temperature: 0.8,
          topP: 0.9,
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error in generateDescriptiveText:", error);
    throw new Error("Failed to generate text from Gemini API.");
  }
};

/**
 * Finds and summarizes information on a given topic using Google Search grounding,
 * and provides citations.
 * @param topic The topic to research.
 * @returns An object containing the summary and a list of sources.
 */
export const findResearchAndCite = async (topic: string): Promise<ResearchResult> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Research the following topic and provide a concise but comprehensive summary suitable for a textbook or online course. Topic: "${topic}"`,
        config: {
            tools: [{ googleSearch: {} }],
        }
    });
    
    const summary = response.text;
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: Source[] = groundingChunks
        .map(chunk => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || 'Untitled Source',
        }))
        .filter(source => source.uri);

    // Deduplicate sources based on URI
    const uniqueSources = Array.from(new Map(sources.map(item => [item['uri'], item])).values());

    return { summary, sources: uniqueSources };
  } catch (error) {
    console.error("Error in findResearchAndCite:", error);
    throw new Error("Failed to fetch research from Gemini API.");
  }
};

/**
 * Generates a table of contents from the entire book's text content.
 * @param bookContent A string containing all text from the book.
 * @returns A promise that resolves to an array of strings (chapter titles).
 */
export const generateTableOfContents = async (bookContent: string): Promise<string[]> => {
  if (!bookContent.trim()) {
    return [];
  }
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Based on the following book content, generate a table of contents. Identify the main chapters or sections and provide a title for each.
      
      Book Content:
      ---
      ${bookContent}
      ---
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: 'A chapter or section title.'
          },
        },
        systemInstruction: "You are an expert book editor. Your task is to create a logical and well-structured table of contents from a manuscript. Respond only with a JSON array of strings, where each string is a title."
      }
    });
    const toc = JSON.parse(response.text);
    return Array.isArray(toc) ? toc : [];
  } catch (error) {
    console.error("Error in generateTableOfContents:", error);
    throw new Error("Failed to generate table of contents from Gemini API.");
  }
};
