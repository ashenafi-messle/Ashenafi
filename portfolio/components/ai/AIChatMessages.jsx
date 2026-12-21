"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, X } from "lucide-react";
import AIChatMessage from "./AIChatMessage";
import AITypingIndicator from "./AITypingIndicator";
import AIEmptyState from "./AIEmptyState";

export default function AIChatMessages({
  messages,
  isLoading,
  error,
  onDismissError,
  onSelectSuggestion,
  compact = false,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading, error]);

  return (
    <div className="ai-messages-scroll" aria-live="polite">
      {messages.length === 0 ? (
        <AIEmptyState
          onSelectSuggestion={onSelectSuggestion}
          compact={compact}
          disabled={isLoading}
        />
      ) : (
        <div className="ai-messages-list">
          {messages.map((msg) => (
            <AIChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && <AITypingIndicator />}
        </div>
      )}

      {error && (
        <div className="ai-error-banner" role="alert">
          <AlertCircle size={16} className="flex-shrink-0 mt-1" />
          <span className="flex-grow-1">{error}</span>
          <button
            type="button"
            className="ai-icon-btn"
            onClick={onDismissError}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
