import { useEffect, useRef } from "react";

function ChatUI({
  messages,
  currentStep,
  value,
  onValueChange,
  onSubmit,
  isSubmitting,
  progress,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, currentStep, isSubmitting]);

  return (
    <div className="glass-card overflow-hidden">
      <div className="border-b border-white/10 px-6 py-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="section-label">Onboarding Chat</p>
            <h2 className="font-display text-2xl font-bold text-white">Tell FinPilot about your money life</h2>
          </div>
          <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-slate-300">
            {Math.round(progress)}% done
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal via-sand to-coral transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex max-h-[34rem] min-h-[26rem] flex-col gap-4 overflow-y-auto px-6 py-6"
      >
        {messages.map((message, index) => (
          <div
            key={`${message.sender}-${index}`}
            className={`max-w-xl rounded-3xl px-5 py-4 ${
              message.sender === "bot"
                ? "self-start bg-white/10 text-slate-100"
                : "self-end bg-gradient-to-r from-teal to-coral text-ink"
            }`}
          >
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.24em] opacity-70">
              {message.sender === "bot" ? "FinPilot" : "You"}
            </p>
            <p className="text-sm leading-7">{message.text}</p>
          </div>
        ))}

        {isSubmitting && (
          <div className="self-start rounded-3xl bg-white/10 px-5 py-4 text-sm text-slate-200">
            Generating your dashboard...
          </div>
        )}
      </div>

      <div className="border-t border-white/10 px-6 py-5">
        {currentStep?.type === "options" ? (
          <div className="flex flex-wrap gap-3">
            {currentStep.options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onSubmit(option)}
                disabled={isSubmitting}
                className="rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-teal/50 hover:bg-teal/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit(value);
            }}
          >
            <input
              value={value}
              type={currentStep?.type === "number" || currentStep?.type === "currency" ? "number" : "text"}
              min={currentStep?.min}
              step={currentStep?.step || "any"}
              placeholder={currentStep?.placeholder}
              disabled={isSubmitting}
              onChange={(event) => onValueChange(event.target.value)}
              className="field-shell flex-1"
            />
            <button
              type="submit"
              disabled={isSubmitting || value === ""}
              className="rounded-2xl bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ChatUI;
