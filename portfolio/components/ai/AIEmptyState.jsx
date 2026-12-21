import { Sparkles } from "lucide-react";
import AISuggestionCards from "./AISuggestionCards";

export default function AIEmptyState({
  onSelectSuggestion,
  compact = false,
  disabled = false,
}) {
  return (
    <div className={`ai-empty-state ${compact ? "ai-empty-compact" : ""}`}>
      <div className="ai-empty-icon" aria-hidden="true">
        <Sparkles size={compact ? 20 : 24} />
      </div>
      <h3 className={compact ? "h6 mb-1" : "h4 mb-2"}>
        Ask the Portfolio Assistant
      </h3>
      <p className="ai-empty-text">
        Welcome. Ask about software engineering topics, or pick a starter
        question below. Personal biography and project facts will be populated
        in Phase 2.
      </p>
      <AISuggestionCards
        onSelect={onSelectSuggestion}
        compact={compact}
        disabled={disabled}
      />
    </div>
  );
}
