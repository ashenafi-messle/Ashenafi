import { STARTER_QUESTIONS } from "@/lib/ai/system-prompt";
import { ArrowUpRight } from "lucide-react";

export default function AISuggestionCards({
  onSelect,
  compact = false,
  disabled = false,
}) {
  const items = compact ? STARTER_QUESTIONS.slice(0, 4) : STARTER_QUESTIONS;

  return (
    <div className={`ai-suggestions ${compact ? "ai-suggestions-compact" : ""}`}>
      {items.map((question) => (
        <button
          key={question}
          type="button"
          className="ai-suggestion-btn"
          disabled={disabled}
          onClick={() => onSelect(question)}
        >
          <span>{question}</span>
          <ArrowUpRight size={14} className="flex-shrink-0" />
        </button>
      ))}
    </div>
  );
}
