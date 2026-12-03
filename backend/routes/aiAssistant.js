
const express = require("express");

const router = express.Router();

// Retry Gemini when temporary service errors occur
const generateWithRetry = async (ai, contents, config) => {
const model = "gemini-3.5-flash-lite";
  const maxRetries = 1;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model,
        contents,
        config,
      });
    } catch (error) {
      const status = Number(error.status);

      const temporaryError = [
        408, 429, 500, 502, 503, 504,
      ].includes(status);

      if (!temporaryError || attempt === maxRetries) {
        throw error;
      }

     const waitTime = 1000;

      console.log(
        `Gemini temporarily unavailable. Retry ${attempt + 1}/${maxRetries} in ${waitTime / 1000} seconds.`
      );

      await new Promise((resolve) =>
        setTimeout(resolve, waitTime)
      );
    }
  }
};

router.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is missing.",
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const safeHistory = Array.isArray(history)
      ? history
      : [];

    const contents = safeHistory
      .filter(
        (item) =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string" &&
          item.content.trim()
      )
      .slice(-12)
      .map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content }],
      }));

    contents.push({
      role: "user",
      parts: [{ text: message.trim() }],
    });

    const config = {
      systemInstruction: `
        You are WorkFlex AI Assistant, a friendly career assistant.

        Help users with:
        1. Finding suitable jobs.
        2. Resume improvement.
        3. Skill development and career planning.
        4. Interview preparation.
        5. Job applications and WorkFlex platform guidance.
        6. Employer and worker guidance.

        Give practical, accurate and beginner-friendly answers.
        Use simple English and clear steps.
        Be supportive and professional.

        Never invent job listings, application statuses,
        user profile details or company information.
        Explain when you do not have access to actual account data.
        Keep answers focused on the user's question.
      `,
    };

    const response = await generateWithRetry(
      ai,
      contents,
      config
    );

    return res.json({
      success: true,
      message:
        response.text ||
        "Sorry, I could not generate a response. Please try again.",
    });

  } catch (error) {
    console.error("Gemini AI error:", error);

    const status = Number(error.status);

    if ([429, 503].includes(status)) {
      return res.status(status).json({
        success: false,
        message:
          "Gemini AI is currently busy. Please try again in a little while.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "WorkFlex AI is temporarily unavailable. Please try again.",
    });
  }
});

module.exports = router;
