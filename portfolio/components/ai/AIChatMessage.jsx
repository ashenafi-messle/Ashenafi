"use client";

import { useState } from "react";
import { Copy, Check, Sparkles, User } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";

export default function AIChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === "assistant";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in insecure contexts
    }
  };

  return (
    <div
      className={`ai-message-row ${
        isAssistant ? "ai-message-row-assistant" : "ai-message-row-user"
      }`}
    >
      <div className="ai-message-avatar" aria-hidden="true">
        {isAssistant ? <Sparkles size={14} /> : <User size={14} />}
      </div>

      <div
        className={`ai-message-bubble ${
          isAssistant ? "ai-bubble-assistant" : "ai-bubble-user"
        }`}
      >
        <div className="ai-message-content">
          {isAssistant ? (
            <MarkdownRenderer content={message.content} />
          ) : (
            message.content
          )}
        </div>

        {isAssistant && (
          <div className="ai-message-actions">
            <button
              type="button"
              className="ai-copy-btn"
              onClick={handleCopy}
              aria-label="Copy assistant response"
            >
              {copied ? (
                <>
                  <Check size={12} />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={12} />
                  Copy
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
