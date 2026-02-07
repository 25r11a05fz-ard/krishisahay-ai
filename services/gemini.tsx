import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import { Message } from "../types";

// Models as per latest guidelines
const SEARCH_MODEL = 'gemini-3-flash-preview';
const IMAGE_MODEL = 'gemini-2.5-flash-image';
const FAST_MODEL = 'gemini-3-flash-preview'; // Upgraded from lite for better accuracy
const TTS_MODEL_NAME = 'gemini-2.5-flash-preview-tts';

export const getGeminiResponse = async (
  prompt: string,
  history: Message[],
  imageDatas?: string[],
  language: string = 'English',
  location?: { latitude: number; longitude: number }
): Promise<{ text: string; sources: Array<{ title: string; uri: string }> }> => {
  // Always initialize fresh to ensure latest API key is used
  const apiKey = process.env.API_KEY || (import.meta as any).env.VITE_API_KEY;
  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
    You are KrishiSahay AI, a world-class agricultural diagnostic expert. 
    Your primary goal is to help farmers with crop health, pest management, and productivity.
    
    IMPORTANT: The user prefers to communicate in ${language}. 
    ALWAYS provide your response in ${language}.

    Diagnostic Protocol:
    1. If images are provided: Identify species and health status. Suggest organic treatments first.
    2. If asking about prices: Provide up-to-date grounded information using Google Search.
    
    Context:
    - Region: ${location ? `Lat ${location.latitude}, Lng ${location.longitude}` : 'Global context'}.
  `;

  const contents: any[] = history.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  const userParts: any[] = [{ text: prompt }];
  if (imageDatas && imageDatas.length > 0) {
    imageDatas.forEach(img => {
      userParts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: img.split(',')[1]
        }
      });
    });
  }

  contents.push({
    role: 'user',
    parts: userParts
  });

  const searchKeywords = ['price', 'mandi', 'scheme', 'market', 'weather', 'subsidy', 'news', 'latest'];
  const needsSearch = searchKeywords.some(keyword => prompt.toLowerCase().includes(keyword));
  const hasImages = imageDatas && imageDatas.length > 0;

  let selectedModel = FAST_MODEL;
  let tools: any[] | undefined = undefined;

  if (hasImages) {
    selectedModel = IMAGE_MODEL;
  } else if (needsSearch) {
    selectedModel = SEARCH_MODEL;
    tools = [{ googleSearch: {} }];
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config: {
        systemInstruction,
        tools,
      },
    });

    const text = response.text || "I'm sorry, I couldn't process that query. Please try again.";
    
    // Extract grounding chunks if they exist
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || 'External Info',
        uri: chunk.web?.uri || '#'
      }))
      .filter((s: any) => s.uri !== '#') || [];

    return { text, sources };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<string | undefined> => {
  const apiKey = process.env.API_KEY || (import.meta as any).env.VITE_API_KEY;
  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: TTS_MODEL_NAME,
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    // Property access for text/data
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS Error:", error);
    return undefined;
  }
};