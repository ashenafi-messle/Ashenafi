"use client";

import { useAIChat } from "./AIChatContext";
import AIChatHeader from "./AIChatHeader";
import AIChatMessages from "./AIChatMessages";
import AIChatInput from "./AIChatInput";

export default function AIChatWindow({
  compact = false,
  onClose,
  showExpand = false,
  title,
  subtitle,
}) {
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearConversation,
    dismissError,
  } = useAIChat();

  return (
    <div className={`ai-chat-window ${compact ? "ai-chat-window-compact" : "ai-chat-window-full"}`}>
      <AIChatHeader
        title={title}
        subtitle={subtitle}
        onClear={clearConversation}
        onClose={onClose}
        showExpand={showExpand}
        hasMessages={messages.length > 0}
      />

      <AIChatMessages
        messages={messages}
        isLoading={isLoading}
        error={error}
        onDismissError={dismissError}
        onSelectSuggestion={sendMessage}
        compact={compact}
      />

      <AIChatInput onSend={sendMessage} isLoading={isLoading} />
    </div>
  );
}
