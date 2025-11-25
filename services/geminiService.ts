import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, ScenarioResult } from '../types';

const apiKey = process.env.API_KEY || '';

// Helper to create client instance (handles API key check implicitly via error if missing in real app, but we assume env is set)
const getClient = () => new GoogleGenAI({ apiKey });

// 1. Chat Bot (Using gemini-3-pro-preview)
export const sendMessageToChatbot = async (
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  const ai = getClient();
  const historyContents = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: historyContents,
    config: {
      systemInstruction: "You are Treasurer.ai, an elite corporate treasury assistant. You are concise, data-driven, and professional. You help with liquidity management, risk assessment, and financial strategy. Speak in a Bloomberg Terminal / Cyberpunk professional style.",
    }
  });

  const result = await chat.sendMessage({ message: newMessage });
  return result.text || "No response received.";
};

// 2. Scenario Planner with Search Grounding (Using gemini-2.5-flash + Google Search)
export const runFinancialScenario = async (
  query: string,
  currentPortfolioContext: string
): Promise<ScenarioResult> => {
  const ai = getClient();
  
  const prompt = `
    Context:
    ${currentPortfolioContext}

    User Scenario Query: "${query}"

    Task:
    1. Use Google Search to find current relevant market data (interest rates, fx rates, news) related to the query.
    2. Analyze how this scenario affects the portfolio context provided.
    3. Return a JSON response with a summary, a risk/impact score (0-100), and 3 actionable recommendations.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          impactScore: { type: Type.NUMBER },
          recommendations: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      }
    }
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const urls: string[] = [];
  
  if (groundingChunks) {
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web?.uri) {
        urls.push(chunk.web.uri);
      }
    });
  }

  const jsonText = response.text || "{}";
  try {
    const parsed = JSON.parse(jsonText);
    return { ...parsed, groundingUrls: urls };
  } catch (e) {
    console.error("Failed to parse scenario JSON", e);
    return {
      summary: "Error generating scenario.",
      impactScore: 0,
      recommendations: ["Try a different query."],
      groundingUrls: urls
    };
  }
};

// 3. Document Analysis (Using gemini-3-pro-preview)
export const analyzeFinancialDocument = async (
  base64Data: string,
  mimeType: string,
  promptText: string = "Analyze this financial document. Extract key figures, dates, and identify any anomalies."
): Promise<string> => {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        },
        { text: promptText }
      ]
    }
  });

  return response.text || "Could not analyze document.";
};

// 4. Agentic Action: Idle Cash Detector (Mocked Logic + AI Confirmation)
// In a real app, this would query backend DBs. Here we simulate "Thinking" via AI to generate the pitch.
export const generateIdleCashProposal = async (amount: number, currency: string): Promise<string> => {
  const ai = getClient();
  const prompt = `
    You are an automated liquidity agent. You detected ${currency} ${amount.toLocaleString()} sitting in a 0% operating account.
    Write a short, punchy, high-urgency notification proposing a sweep to a Money Market Fund yielding 4.8%.
    Keep it under 30 words. Use "Terminal" style language.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt
  });
  
  return response.text || `Move ${currency} ${amount} to MMF (4.8% APY) immediately.`;
};
