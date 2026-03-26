/*export const reviewCode = (req, res) => {
  res.json({
    message: "Review endpoint is working 🚀"
  });
};*/
import { analyzeCode } from "../services/aiServices.js";

export const reviewCode = async (req, res) => {
  try {
    const { code, language } = req.body;
    if(!code){
      return res.status(400).json({ error: "Code is required" });
    }
    const aiResponse = await analyzeCode(code, language);//calls the analyzeCode function from aiServices, passing the code and language from the request body
    const cleaned = aiResponse
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    res.json({
      success: true,
      data: parsed
    });


  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI failed" });
  }
};