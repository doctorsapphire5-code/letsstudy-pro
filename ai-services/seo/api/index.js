
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: ["https://ai.seo.letsstudy.pro"],
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    system: "LetsStudy Pro AI SEO",
    status: "online"
  });
});

app.post("/api/seo", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required"
      });
    }

    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(500).json({
        success: false,
        message: "AI provider is not configured"
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "You are LetsStudy Pro SEO AI. Help with SEO professionally.\n\n" + message
            }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: data
      });
    }

    res.json({
      success: true,
      system: "LetsStudy Pro AI SEO",
      reply: data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n") || "No response"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = app;
