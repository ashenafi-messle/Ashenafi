"use client";

import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { useAIChat } from "./AIChatContext";
import AIChatWindow from "./AIChatWindow";

export default function AIChatWidget() {
  const pathname = usePathname();
  const { isWidgetOpen, setIsWidgetOpen } = useAIChat();

  // Hide the floating widget on the dedicated full-page assistant route
  if (pathname === "/ai-assistant") return null;

  return (
    <div className="ai-widget-root">
      {isWidgetOpen && (
        <div
          className="ai-widget-panel"
          role="dialog"
          aria-label="AI Portfolio Assistant"
        >
          <AIChatWindow
            compact
            showExpand
            onClose={() => setIsWidgetOpen(false)}
          />
        </div>
      )}

      <button
        type="button"
        className={`ai-fab ${isWidgetOpen ? "ai-fab-open" : ""}`}
        onClick={() => setIsWidgetOpen((prev) => !prev)}
        aria-label={
          isWidgetOpen ? "Close AI assistant" : "Open AI portfolio assistant"
        }
        aria-expanded={isWidgetOpen}
      >
        {isWidgetOpen ? <X size={22} /> : <Sparkles size={20} />}
        {!isWidgetOpen && <span className="ai-fab-label d-none d-sm-inline">Ask AI</span>}
      </button>
    </div>
  );
}
