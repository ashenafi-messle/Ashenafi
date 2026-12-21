"use client";

import { useState, useRef } from "react";
import { Send } from "lucide-react";

const MAX_LENGTH = 1500;

export default function AIChatInput({
  onSend,
  isLoading,
  placeholder = "Ask a question... (Enter to send, Shift+Enter for new line)",
}) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleChange = (e) => {
    setValue(e.target.value.slice(0, MAX_LENGTH));
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
    }
  };

  return (
    <form
      className="ai-input-bar"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor="ai-chat-input" className="visually-hidden">
        Message the portfolio assistant
      </label>
      <textarea
        id="ai-chat-input"
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={isLoading}
        className="ai-input-textarea"
        aria-label="Message input"
      />
      <button
        type="submit"
        className="ai-send-btn"
        disabled={isLoading || !value.trim()}
        aria-label="Send message"
      >
        <Send size={16} />
      </button>
    </form>
  );
}
