import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log("API KEY:", process.env.GEMINI_API_KEY);

export const analyzeCode = async (code, language = "javascript") => {  //input is code and language, default is javascript
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const prompt = `
You are a senior software engineer reviewing ${language} code.

Analyze the code and return STRICT JSON:

{
  "summary": "",
  "issues": {
    "critical": [],
    "major": [],
    "minor": []
  },
  "score": {
    "overall": 0
  },
  "improvedCode": ""
}

Code:
${code}
`;

    const result = await model.generateContent(prompt); //sends the req to gemini
    const response = await result.response;
    const text = response.text(); //returns raw text response from gemini

    return text;

  } catch (error) {
    console.error("AI Error:", error);
    throw error;
  }
};