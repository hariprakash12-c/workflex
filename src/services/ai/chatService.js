
const API_URL = "https://workflex-lpv2.onrender.com/api/ai/chat";

/**
 * Send a message to WorkFlex Gemini AI.
 */
export const getAssistantResponse = async (message, history = []) => {
  if (!message || !message.trim()) {
    return "Please enter a question so I can help you.";
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: message.trim(),
        history: history.map((item) => ({
          role: item.role,
          content: item.content,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to connect to WorkFlex AI."
      );
    }

    return data.message || "Sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("WorkFlex AI service error:", error);
    throw error;
  }
};

export default {
  getAssistantResponse,
};
