"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";

const AIChatContext = createContext(null);

export function AIChatProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const inFlightRef = useRef(false);

  const sendMessage = useCallback(async (rawText) => {
    const text = String(rawText || "").trim();
    if (!text || inFlightRef.current) return;

    inFlightRef.current = true;
    setError("");
    setIsLoading(true);

    const userMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: Date.now(),
    };

    const historySnapshot = messages.slice(-14).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historySnapshot,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to reach the AI assistant right now."
        );
      }

      const assistantMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(
        err?.message || "Something went wrong while sending your message."
      );
    } finally {
      setIsLoading(false);
      inFlightRef.current = false;
    }
  }, [messages]);

  const clearConversation = useCallback(() => {
    setMessages([]);
    setError("");
  }, []);

  return (
    <AIChatContext.Provider
      value={{
        messages,
        isLoading,
        error,
        isWidgetOpen,
        setIsWidgetOpen,
        sendMessage,
        clearConversation,
        dismissError: () => setError(""),
      }}
    >
      {children}
    </AIChatContext.Provider>
  );
}

export function useAIChat() {
  const ctx = useContext(AIChatContext);
  if (!ctx) {
    throw new Error("useAIChat must be used inside AIChatProvider");
  }
  return ctx;
}
