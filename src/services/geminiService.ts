import { GoogleGenAI, Type } from "@google/genai";

function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is missing. Please set it in your environment variables.");
  }
  return new GoogleGenAI({ apiKey });
}

export async function getTrendingProducts(budget: string, category?: string) {
  const ai = getAI();
  const prompt = `Act as an Indian Dropshipping Expert.
Suggest 5 to 10 trending products for a dropshipping/reselling business in India.
Budget: ${budget} (approximate, allow variation).
Category: ${category || "All Trending Categories"}.

Follow these rules:
- Focus on products popular on Meesho, Amazon India, Flipkart, and Instagram.
- Prioritize visually attractive, easy to sell online, and COD-friendly items.
- Provide: Product Name, Category, Target Audience, Estimated Cost (₹), Suggested Selling Price (₹), Profit Margin (₹), and Reason for Trending.

Return a JSON list of products.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            category: { type: Type.STRING },
            targetAudience: { type: Type.STRING },
            costPrice: { type: Type.NUMBER },
            sellingPrice: { type: Type.NUMBER },
            profitMargin: { type: Type.NUMBER },
            trendingReason: { type: Type.STRING },
          },
          required: ["name", "category", "targetAudience", "costPrice", "sellingPrice", "profitMargin", "trendingReason"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function generateProductContent(productLink: string) {
  const ai = getAI();
  const prompt = `Act as an Indian Instagram Marketing Expert for reselling business.
The user provided a product link: ${productLink}.
Based on this product, generate high-converting content for Instagram.

Required sections:
1) INSTAGRAM CAPTION: Strong hook, benefit-focused, include price placeholder, urgency, mention COD.
2) HASHTAGS: 10-15 Indian audience focused hashtags.
3) DM AUTO REPLIES: Short replies for "price", "how to order", "available", "cod available".
4) SELLING POINTS: 3-5 simple, emotional, or practical reasons to buy.

Return a JSON object.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          caption: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          dmReplies: {
            type: Type.OBJECT,
            properties: {
              price: { type: Type.STRING },
              howToOrder: { type: Type.STRING },
              available: { type: Type.STRING },
              cod: { type: Type.STRING },
            },
            required: ["price", "howToOrder", "available", "cod"],
          },
          sellingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["caption", "hashtags", "dmReplies", "sellingPoints"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
