
import { GoogleGenAI, Type } from "@google/genai";
import { VocabItem, SynonymDetail, VocabLevel } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Changed return type from Partial<VocabItem>[] to any[] because the AI returns a flattened object 
// structure (containing translation, pos, etc. at the root) which does not match the 
// nested structure of VocabItem.
export const getEnrichedVocabDetails = async (inputWords: string[]): Promise<any[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following English words or phrases and provide accurate details for a language learning app. 
    Correct any spelling errors if they occur.
    Words/Phrases: ${inputWords.join(', ')}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING, description: 'The corrected word or phrase' },
            type: { type: Type.STRING, enum: ['word', 'phrase'] },
            translation: { type: Type.STRING },
            pos: { type: Type.STRING, description: 'Part of speech (e.g. noun, verb, adj)' },
            synonyms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  translation: { type: Type.STRING },
                  nuance: { type: Type.STRING, description: 'Chinese explanation of the difference from the target word' }
                },
                required: ['word', 'translation', 'nuance']
              }
            },
            exampleSentence: { type: Type.STRING },
            exampleTranslation: { type: Type.STRING }
          },
          required: ['word', 'type', 'translation', 'pos', 'synonyms', 'exampleSentence', 'exampleTranslation']
        }
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return [];
  }
};

// Generates intelligent fill-in-the-blank quiz questions based on target vocabulary.
export const generateQuizQuestions = async (
  targetVocabs: VocabItem[], 
  allVocabs: VocabItem[], 
  blacklistedWords: string[]
): Promise<any[]> => {
  // We send the blacklist and vocabulary list to Gemini to ensure uniqueness and diversity
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate one high-quality fill-in-the-blank question for each of the following target words.
    
    Target Words: ${targetVocabs.map(v => v.word).join(', ')}
    Blacklisted Words (DO NOT use these as distractors): ${blacklistedWords.join(', ')}
    
    Each question must:
    1. Use a professional, contextual sentence (e.g., "The mayor has such a ______ schedule...").
    2. Have 4 options (A, B, C, D) + the correct word.
    3. Options must be similar in POS but distinct in meaning.
    4. Provide the sentence translation, option translations, and a detailed explanation.
    5. Ensure the correct answer is the target word.
    
    Response MUST be an array matching the order of target words.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sentence: { type: Type.STRING },
            sentenceTranslation: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  translation: { type: Type.STRING }
                }
              }
            },
            explanation: { type: Type.STRING }
          },
          required: ['sentence', 'sentenceTranslation', 'options', 'explanation']
        }
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (e) {
    console.error("Failed to parse quiz questions", e);
    return [];
  }
};
