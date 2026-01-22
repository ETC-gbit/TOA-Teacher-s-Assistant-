
import { GoogleGenAI, Type } from "@google/genai";
import { MessageTemplate, Student } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateAdminMessage = async (data: MessageTemplate): Promise<string> => {
  const ai = getAI();
  
  const prompt = `
    Act as a professional and highly encouraging School Administrator in Zimbabwe at Twin One Academy.
    
    Task: Transform the following messy teacher notes into a polite, professional, and grammatically correct WhatsApp message for a parent.
    
    School Context: Twin One Academy (Private/Elite School)
    Student: ${data.studentName}
    Class: ${data.className}
    Teacher's Notes: ${data.rawNotes}
    
    Style Guidelines:
    - Formal but warm greeting: 'Dear Parent, Greetings from Twin One Academy.'
    - Clear and concise: Keep it under 60 words.
    - Professional Zimbabwean context: Use standard English, avoid slang.
    - Call to action: If notes imply a need for response, invite the parent to chat or visit.
    - Signature: 'Regards, Administration - Twin One Academy.'
    
    Return ONLY the final message content. No conversational fillers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.6,
      }
    });

    return response.text?.trim() || "Unable to generate professional draft at this time.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate message.");
  }
};

export const extractStudentFromImage = async (base64Image: string, mimeType: string): Promise<{ name: string; parentPhone: string } | null> => {
  const ai = getAI();
  
  const prompt = "Extract the student's full name and the parent's primary mobile phone number from this image. If it's a roster or form, focus on the most relevant details. Return strictly as JSON.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            parentPhone: { type: Type.STRING }
          },
          required: ["name", "parentPhone"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    const result = JSON.parse(text);
    return result.name || result.parentPhone ? result : null;
  } catch (error) {
    console.error("Extraction error:", error);
    return null;
  }
};

export const parseSheetPaste = async (pastedText: string): Promise<Student[]> => {
  const ai = getAI();
  const prompt = `You are a data extraction assistant. Take this raw text (pasted from a spreadsheet) and extract student names and parent phone numbers. Standardize phone numbers to include country codes if missing (assume +263 for Zimbabwe). Text: "${pastedText}"`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              parentPhone: { type: Type.STRING }
            },
            required: ["name", "parentPhone"]
          }
        }
      }
    });

    const text = response.text;
    return text ? JSON.parse(text) : [];
  } catch (error) {
    console.error("Paste parse error:", error);
    return [];
  }
};
