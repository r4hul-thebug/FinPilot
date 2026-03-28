import { useEffect, useRef } from "react";

function formatTime(value) {
  if (!value) {
    return "";
  }

  return new Date(value).toLocaleString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  });
}

function AdvisorChatPanel({
  messages,
  inputValue,
  onInputChange,
  onSend,
  isSending,
  quickPrompts,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  return (
    <div className="glass-card overflow-hidden">
      <div className="border-b border-white/10 px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="section-label">AI Chat Advisor</p>
            <h2 className="font-display text-2xl font-bold text-white">Ask about your money decisions</h2>
          </div>
          <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-slate-300">
            Profile-aware
          </span>
        </div>
      </div>

      <div ref={containerRef} className="flex max-h-[34rem] min-h-[28rem] flex-col gap-4 overflow-y-auto px-6 py-6">
        {messages.map((message) => (
          <div
            key={`${message.chat_id || message.created_at || ""}-${message.role}-${message.content.slice(0, 12)}`}
            className={`max-w-2xl rounded-3xl px-5 py-4 ${
              message.role === "assistant"
                ? "self-start bg-white/10 text-slate-100"
                : "self-end bg-gradient-to-r from-teal to-coral text-ink"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-4 text-xs uppercase tracking-[0.24em] opacity-70">
              <span>{message.role === "assistant" ? "FinPilot" : "You"}</span>
              <span>{formatTime(message.created_at)}</span>
            </div>
            <p className="text-sm leading-7 whitespace-pre-wrap">{message.content}</p>
          </div>
        ))}

        {messages.length === 0 && (
          <div className="self-start rounded-3xl bg-white/10 px-5 py-4 text-sm text-slate-200">
            Start with a question like “How much should I increase my SIP?” or “Should I focus on tax saving or emergency fund first?”
          </div>
        )}

        {isSending && (
          <div className="self-start rounded-3xl bg-white/10 px-5 py-4 text-sm text-slate-200">
            FinPilot is thinking...
          </div>
        )}
      </div>

      <div className="border-t border-white/10 px-6 py-5">
        <div className="mb-4 flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSend(prompt)}
              disabled={isSending}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            onSend(inputValue);
          }}
        >
          <input
            value={inputValue}
            onChange={(event) => onInputChange(event.target.value)}
            disabled={isSending}
            placeholder="Ask about emergency fund, SIP, FIRE, tax, or spending..."
            className="field-shell flex-1"
          />
          <button
            type="submit"
            disabled={isSending || inputValue.trim() === ""}
            className="rounded-2xl bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90 disabled:opacity-60"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdvisorChatPanel;

