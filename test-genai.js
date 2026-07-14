require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function test() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Hello world!",
      config: {
        temperature: 0.3,
        maxOutputTokens: 400
      }
    });
    console.log("Response text getter:", response.text);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
