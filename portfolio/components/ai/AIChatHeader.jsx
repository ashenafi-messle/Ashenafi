"use client";

import Link from "next/link";
import { Sparkles, Trash2, X, Maximize2 } from "lucide-react";

export default function AIChatHeader({
  title = "Portfolio Assistant",
  subtitle = "Ask about projects, skills & engineering",
  onClear,
  onClose,
  showExpand = false,
  hasMessages = false,
}) {
  return (
    <div className="ai-chat-header">
      <div className="d-flex align-items-center gap-2 min-w-0">
        <div className="ai-avatar-badge" aria-hidden="true">
          <Sparkles size={16} />
        </div>
        <div className="min-w-0">
          <div className="ai-header-title text-truncate">{title}</div>
          <div className="ai-header-subtitle d-flex align-items-center gap-1 text-truncate">
            <span className="ai-status-dot" aria-hidden="true" />
            <span>{subtitle}</span>
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-1 flex-shrink-0">
        {hasMessages && (
          <button
            type="button"
            className="ai-icon-btn"
            onClick={onClear}
            title="Clear conversation"
            aria-label="Clear conversation"
          >
            <Trash2 size={16} />
          </button>
        )}
        {showExpand && (
          <Link
            href="/ai-assistant"
            className="ai-icon-btn"
            onClick={onClose}
            title="Open full-page assistant"
            aria-label="Open full-page assistant"
          >
            <Maximize2 size={15} />
          </Link>
        )}
        {onClose && (
          <button
            type="button"
            className="ai-icon-btn"
            onClick={onClose}
            title="Close assistant"
            aria-label="Close assistant"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
