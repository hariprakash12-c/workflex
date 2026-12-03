
import { useState } from "react";
import { Bot, Send, User, Sparkles } from "lucide-react";
import { getAssistantResponse } from "../../services/ai/chatService";

function AiAssistant({
  onSendMessage,
  title = "WorkFlex AI Assistant",
}) {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! Welcome to WorkFlex! I'm your AI career assistant. Ask me about jobs, resumes, skills, interviews or career opportunities.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    const conversationHistory = messages.map((item) => ({
      role: item.role,
      content: item.content,
    }));

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: trimmedMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response =
        typeof onSendMessage === "function"
          ? await onSendMessage(trimmedMessage)
          : await getAssistantResponse(
              trimmedMessage,
              conversationHistory
            );

      const reply =
        typeof response === "string"
          ? response
          : response?.message ||
            response?.reply ||
            "Sorry, I couldn't generate a response.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: reply,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            error?.message ||
            "WorkFlex AI is temporarily unavailable. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ai-assistant">
      <div className="ai-assistant-header">
        <Bot size={22} />
        <h3>{title}</h3>
        <Sparkles size={17} />
      </div>

      <div className="ai-assistant-messages" aria-live="polite">
        {messages.map((item, index) => (
          <div
            key={index}
            className={`ai-message ai-message-${item.role}`}
          >
            {item.role === "assistant" ? (
              <Bot size={17} />
            ) : (
              <User size={17} />
            )}

            <p>{item.content}</p>
          </div>
        ))}

        {loading && (
          <p className="ai-assistant-loading">
            WorkFlex AI is thinking...
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="ai-assistant-form"
      >
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ask WorkFlex AI anything..."
          aria-label="Message the AI assistant"
          maxLength={1000}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !message.trim()}
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>
    </section>
  );
}

export default AiAssistant;
