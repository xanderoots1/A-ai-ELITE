import { GoogleGenAI } from "@google/genai";
import { Ingredient, Transaction } from "../types";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const generateBusinessInsights = async (
  inventory: Ingredient[],
  transactions: Transaction[]
): Promise<string> => {
  if (!apiKey) {
    return "API Key não configurada. Por favor, configure a chave da API para receber insights.";
  }

  // Filter last 7 days of transactions to keep context small
  const recentTransactions = transactions.slice(-50);
  const lowStock = inventory.filter(i => i.stockQuantity <= i.minStockThreshold);

  const prompt = `
    Você é um consultor especialista em gestão de açaiterias.
    Analise os seguintes dados do meu negócio e me dê 3 dicas curtas e acionáveis (máximo 2 frases cada) para melhorar o lucro ou gestão.
    
    Estoque Crítico (Baixo): ${JSON.stringify(lowStock.map(i => i.name))}
    Resumo Financeiro Recente: ${JSON.stringify(recentTransactions)}
    
    Responda em Português do Brasil, formatado em Markdown. Foque em sugestões de reposição, promoções ou corte de gastos.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Não foi possível gerar insights no momento.";
  } catch (error) {
    console.error("Erro ao consultar Gemini:", error);
    return "Erro ao conectar com a IA. Tente novamente mais tarde.";
  }
};