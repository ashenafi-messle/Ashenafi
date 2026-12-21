export default function AITypingIndicator() {
  return (
    <div className="ai-message-row ai-message-row-assistant" role="status" aria-live="polite">
      <div className="ai-typing-bubble">
        <span className="ai-typing-dot" />
        <span className="ai-typing-dot" />
        <span className="ai-typing-dot" />
        <span className="visually-hidden">Assistant is typing</span>
      </div>
    </div>
  );
}
