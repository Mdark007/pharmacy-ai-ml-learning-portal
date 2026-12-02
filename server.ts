import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
app.use(helmet());
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: "Too many requests from this IP, please try again later." }));

  // Initialize Gemini client lazily to avoid crashing on startup if the key is missing
  let aiClient: GoogleGenAI | null = null;
  function getAi() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.warn("GEMINI_API_KEY environment variable is not defined");
      }
      aiClient = new GoogleGenAI({ apiKey: apiKey || "" });
    }
    return aiClient;
  }

  // API Route for search-grounded Gemini requests
  app.post("/api/gemini/grounding", async (req, res) => {
    try {
      const { message, chatHistory } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getAi();
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API Key is not configured in the workspace" });
      }

      // Format contents for the @google/genai SDK
      const contents: any[] = [];
      if (chatHistory && Array.isArray(chatHistory)) {
        for (const turn of chatHistory) {
          contents.push({
            role: turn.role === "user" ? "user" : "model",
            parts: [{ text: turn.text }]
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: "You are the Gemini AI Pharmacist Tutor & Study Assistant. Provide exceptionally accurate, up-to-date pharmaceutical, biochemical, clinical, and clinical trial info. You MUST use Google Search grounding (automatically enabled) to find the absolute latest data on any compound, trial, or dosing interval. Keep explanations clear, academic, and structured. Cite sources when possible.",
          tools: [
            { googleSearch: {} }
          ]
        }
      });

      const text = response.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated";
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata;

      res.json({ text, groundingMetadata });
    } catch (error: any) {
      console.error("Gemini grounding API error:", error);
      res.status(500).json({ error: error.message || "An error occurred while calling the Gemini API" });
    }
  });

  // API health route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
