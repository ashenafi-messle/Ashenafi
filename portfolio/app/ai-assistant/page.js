import AIChatWindow from "@/components/ai/AIChatWindow";

export const metadata = {
  title: "AI Assistant",
  description:
    "Interactive AI-powered portfolio assistant powered by Groq to answer questions about software engineering and future verified portfolio knowledge.",
};

export default function AIAssistantPage() {
  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            AI Assistant · Phase 1
          </span>
          <h1 className="page-title mb-3">Portfolio AI Assistant</h1>
          <p className="mb-0" style={{ maxWidth: "62ch", fontSize: "1.06rem" }}>
            A conversational interface designed to represent this portfolio.
            General software engineering questions are supported now; verified
            personal biography, career, and project knowledge will be loaded in
            Phase 2.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="ai-page-shell">
            <AIChatWindow
              title="Ashenafi's Portfolio Assistant"
              subtitle="Powered by Groq · Phase 1 knowledge pending"
            />
          </div>
        </div>
      </section>
    </>
  );
}
