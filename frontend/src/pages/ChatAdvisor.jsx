import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdvisorChatPanel from "../components/AdvisorChatPanel";
import { fetchChatHistory, fetchDashboard, sendAdvisorMessage } from "../services/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function ChatAdvisor() {
  const { userId } = useParams();
  const [dashboard, setDashboard] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [openAiEnabled, setOpenAiEnabled] = useState(false);
  const [responseSource, setResponseSource] = useState("");

  useEffect(() => {
    const activeUserId = userId || window.localStorage.getItem("finpilotUserId");

    if (!activeUserId) {
      setError("No user selected. Complete onboarding before opening the advisor.");
      setLoading(false);
      return;
    }

    window.localStorage.setItem("finpilotUserId", String(activeUserId));

    const load = async () => {
      try {
        const [dashboardResponse, historyResponse] = await Promise.all([
          fetchDashboard(activeUserId),
          fetchChatHistory(activeUserId),
        ]);
        setDashboard(dashboardResponse);
        setMessages(historyResponse.messages);
        setOpenAiEnabled(Boolean(historyResponse.openai_enabled));
      } catch (requestError) {
        setError("Could not load your advisor context. Please check that the backend is running.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  const quickPrompts = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return [
      "What should I prioritize first right now?",
      "How can I improve my money health score?",
      "Should I increase my SIP or build emergency fund first?",
      "What is the smartest tax-saving move for me?",
    ];
  }, [dashboard]);

  const handleSend = async (rawMessage) => {
    const message = rawMessage.trim();
    if (!message || !dashboard || isSending) {
      return;
    }

    setIsSending(true);
    setInputValue("");

    try {
      const response = await sendAdvisorMessage({
        user_id: dashboard.user_id,
        message,
      });

      setOpenAiEnabled(Boolean(response.openai_enabled));
      setResponseSource(response.response_source || "");
      setMessages((previous) => [
        ...previous,
        response.user_message,
        response.assistant_message,
      ]);
    } catch (requestError) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "I hit a problem while answering. Please try again in a moment.",
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return <div className="glass-card p-8 text-center text-slate-300">Loading your advisor chat...</div>;
  }

  if (error) {
    return <div className="glass-card p-8 text-center text-coral">{error}</div>;
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.42fr_0.58fr]">
        <div className="space-y-6">
          <div className="glass-card p-7">
            <p className="section-label">Context Snapshot</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-white">Your advisor knows your plan</h1>
            <p className="mt-4 leading-8 text-slate-300">
              FinPilot uses your stored profile, health score, FIRE path, tax view, and recommendations to answer questions with context.
            </p>

            <div className="mt-6 grid gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Chat mode</p>
                <p className="mt-2 text-2xl font-bold text-white">{openAiEnabled ? "AI Live" : "Fallback Mode"}</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">
                  {openAiEnabled
                    ? "OpenAI is configured, so the advisor can generate model-based responses."
                    : "OPENAI_API_KEY is not configured on the backend, so replies use deterministic fallback logic."}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Goal</p>
                <p className="mt-2 text-2xl font-bold text-white">{dashboard.profile.goal}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Money health score</p>
                <p className="mt-2 text-2xl font-bold text-white">{dashboard.health.health_score.toFixed(1)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Recommended SIP</p>
                <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(dashboard.fire.required_sip)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Tax-saving opportunity</p>
                <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(dashboard.tax.tax_saving)}</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-7">
            <p className="section-label">Advisor Brief</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">{dashboard.advisor_brief?.headline}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">{dashboard.advisor_brief?.summary}</p>
            {responseSource && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Last response source</p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {responseSource === "ai"
                    ? "Generated by OpenAI"
                    : responseSource === "fallback_no_api_key"
                      ? "Fallback reply because OPENAI_API_KEY is missing"
                      : responseSource === "fallback_api_error"
                        ? "Fallback reply because the OpenAI call failed"
                        : "Fallback reply"}
                </p>
              </div>
            )}
            <div className="mt-6 space-y-3">
              {dashboard.recommendations.slice(0, 3).map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{item.description}</p>
                </div>
              ))}
            </div>
            <Link
              to={`/dashboard/${dashboard.user_id}`}
              className="mt-6 inline-flex rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        <AdvisorChatPanel
          messages={messages}
          inputValue={inputValue}
          onInputChange={setInputValue}
          onSend={handleSend}
          isSending={isSending}
          quickPrompts={quickPrompts}
        />
      </section>
    </div>
  );
}

export default ChatAdvisor;
