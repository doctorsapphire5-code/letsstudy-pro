
const express = require("express");
const cors = require("cors");

const app = express();

// ========================================
// LETSSTUDY PRO UNIVERSAL BACKEND
// ========================================

app.use(cors({
  origin: true,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ========================================
// AI CONFIGURATION
// ========================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const AI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const AI_SYSTEM = `
You are LetsStudy Pro AI.

You are a global intelligent assistant for:
SEO, GEO, digital marketing, education, programming,
research, business, content creation, design,
productivity, technology and professional development.

Provide accurate, useful and practical answers.
Adapt your response to the requested AI service.
`;

// ========================================
// AI SERVICE IDENTITIES
// ========================================

const AI_SERVICES = {
  seo: "You are LetsStudy Pro SEO and GEO expert.",
  content: "You are LetsStudy Pro AI Content Creator.",
  research: "You are LetsStudy Pro Research Assistant.",
  design: "You are LetsStudy Pro AI Design Assistant.",
  lessons: "You are LetsStudy Pro AI Teacher.",
  cv: "You are LetsStudy Pro CV and Career Assistant.",
  rank: "You are LetsStudy Pro SEO Ranking Assistant.",
  speaker: "You are LetsStudy Pro AI Speaking Assistant.",
  website: "You are LetsStudy Pro Website Development Assistant.",
  chat: "You are LetsStudy Pro General AI Assistant.",
  general: AI_SYSTEM
};

// ========================================
// HEALTH CHECK
// ========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    service: "LetsStudy Pro Universal API",
    status: "online",
    version: "1.0.0"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    ai: "available",
    service: "LetsStudy Pro"
  });
});

// ========================================
// UNIVERSAL AI ENDPOINT
// ========================================

async function handleAI(req, res) {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "GEMINI_API_KEY is missing"
      });
    }

    const {
      message,
      service = "general",
      systemPrompt,
      history = []
    } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid message is required"
      });
    }

    const serviceName = String(service).toLowerCase();
    const selectedPrompt =
      AI_SERVICES[serviceName] || AI_SERVICES.general;

    const contents = [];

    if (Array.isArray(history)) {
      for (const item of history.slice(-20)) {
        if (
          item &&
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string"
        ) {
          contents.push({
            role: item.role,
            parts: [{ text: item.text }]
          });
        }
      }
    }

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: systemPrompt
                ? `${selectedPrompt}\n${String(systemPrompt).slice(0, 10000)}`
                : selectedPrompt
            }]
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);

      return res.status(response.status).json({
        success: false,
        message: data?.error?.message || "AI request failed"
      });
    }

    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("");

    return res.json({
      success: true,
      service: "LetsStudy Pro Universal AI",
      aiService: serviceName,
      model: AI_MODEL,
      reply
    });

  } catch (error) {
    console.error("Universal AI error:", error);

    return res.status(500).json({
      success: false,
      message: "Universal AI server error"
    });
  }
}

// Main endpoint
app.post("/api/ai", handleAI);

// Compatibility endpoints
app.post("/api/ai-assistant", handleAI);
app.post("/api/ai-seo-assistant", handleAI);

// ========================================
// PESAPAL INTEGRATION
// ========================================

// IMPORTANT:
// Preserve and insert your ORIGINAL Pesapal
// environment variables, helpers, routes,
// callback, IPN and payment verification code
// here without changing their implementation.

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl
  });
});

// ========================================
// ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
  console.error("API error:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// ========================================
// EXPORT
// ========================================

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(
      `LetsStudy Pro Universal API running on ${PORT}`
    );
  });
}
