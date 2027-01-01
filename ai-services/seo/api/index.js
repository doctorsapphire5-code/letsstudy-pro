
const express = require("express");
const cors = require("cors");

const app = express();

const SYSTEM_NAME =
  process.env.AI_SYSTEM_NAME || "LetsStudy Pro AI SEO";

const SYSTEM_INSTRUCTIONS =
  process.env.AI_SYSTEM_INSTRUCTIONS ||
  "You are LetsStudy Pro AI SEO. Provide professional SEO assistance.";

const GEMINI_MODEL = process.env.GEMINI_MODEL;

app.use(cors({
  origin: process.env.PUBLIC_ORIGIN,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    system: SYSTEM_NAME,
    status: "online"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required"
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || !GEMINI_MODEL) {
      return res.status(503).json({
        success: false,
        message: "AI provider configuration is missing"
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_INSTRUCTIONS }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("AI provider error:", data);

      return res.status(502).json({
        success: false,
        message: "AI provider request failed"
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n");

    return res.json({
      success: true,
      system: SYSTEM_NAME,
      reply: reply || "No AI response returned"
    });

  } catch (error) {
    console.error("AI service error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal AI service error"
    });
  }
});

module.exports = app;
