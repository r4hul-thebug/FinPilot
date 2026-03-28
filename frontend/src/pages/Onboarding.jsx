import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ChatUI from "../components/ChatUI";
import { onboardUser } from "../services/api";

const steps = [
  {
    key: "age",
    prompt: "How old are you right now?",
    type: "number",
    placeholder: "29",
    min: 18,
    step: 1,
  },
  {
    key: "salary",
    prompt: "What is your monthly salary in INR?",
    type: "currency",
    placeholder: "95000",
    min: 0,
  },
  {
    key: "expenses",
    prompt: "What do you usually spend every month?",
    type: "currency",
    placeholder: "42000",
    min: 0,
  },
  {
    key: "savings",
    prompt: "How much cash savings do you have today?",
    type: "currency",
    placeholder: "180000",
    min: 0,
  },
  {
    key: "investment",
    prompt: "What is the current value of your investments?",
    type: "currency",
    placeholder: "320000",
    min: 0,
  },
  {
    key: "risk_level",
    prompt: "How much investment risk are you comfortable with?",
    type: "options",
    options: ["Low", "Medium", "High"],
  },
  {
    key: "goal",
    prompt: "Which goal matters most right now?",
    type: "options",
    options: ["Wealth", "House", "FIRE", "Travel"],
  },
];

function formatResponse(step, value) {
  if (step.type === "currency") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  return String(value);
}

function Onboarding() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMessages([
      {
        sender: "bot",
        text: "Hello. I’m FinPilot, your AI money mentor. I’ll ask a few quick questions and build your first financial dashboard.",
      },
      {
        sender: "bot",
        text: steps[0].prompt,
      },
    ]);
  }, []);

  const currentStep = stepIndex < steps.length ? steps[stepIndex] : null;
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const submitStep = async (rawValue) => {
    if (!currentStep || isSubmitting) {
      return;
    }

    if (rawValue === "" || rawValue === undefined || rawValue === null) {
      return;
    }

    const parsedValue =
      currentStep.type === "number" || currentStep.type === "currency"
        ? Number(rawValue)
        : rawValue;

    if (!Number.isFinite(parsedValue) && currentStep.type !== "options") {
      return;
    }

    if (
      (currentStep.type === "number" || currentStep.type === "currency") &&
      parsedValue < (currentStep.min ?? 0)
    ) {
      return;
    }

    const nextAnswers = {
      ...answers,
      [currentStep.key]: parsedValue,
    };

    const userMessage = {
      sender: "user",
      text: formatResponse(currentStep, parsedValue),
    };

    if (stepIndex === steps.length - 1) {
      setMessages((previous) => [
        ...previous,
        userMessage,
        {
          sender: "bot",
          text: "Perfect. I’m calculating your money health, FIRE runway, and action plan now.",
        },
      ]);
      setAnswers(nextAnswers);
      setInputValue("");
      setIsSubmitting(true);

      try {
        const response = await onboardUser(nextAnswers);
        const userId = response.dashboard.user_id;
        window.localStorage.setItem("finpilotUserId", String(userId));
        navigate(`/dashboard/${userId}`);
      } catch (error) {
        setMessages((previous) => [
          ...previous,
          {
            sender: "bot",
            text: "I hit a problem while creating your plan. Please make sure the backend server is running and try again.",
          },
        ]);
        setIsSubmitting(false);
      }

      return;
    }

    const nextStep = steps[stepIndex + 1];
    setAnswers(nextAnswers);
    setMessages((previous) => [
      ...previous,
      userMessage,
      {
        sender: "bot",
        text: nextStep.prompt,
      },
    ]);
    setStepIndex((previous) => previous + 1);
    setInputValue("");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.42fr_0.58fr]">
      <section className="glass-card p-7">
        <p className="section-label">Start here</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-white">A financial checkup that feels conversational.</h1>
        <p className="mt-5 leading-8 text-slate-300">
          Share seven quick inputs. FinPilot stores them in SQLite, scores your money health,
          estimates your FIRE corpus, and suggests what to do next.
        </p>

        <div className="mt-8 space-y-4">
          {[
            "No login or banking integrations required",
            "Deterministic calculations for fast demo performance",
            "Built for Indian salary, expense, and tax contexts",
          ].map((item) => (
            <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <span className="mt-1 h-2.5 w-2.5 rounded-full bg-teal" />
              <p className="text-sm leading-7 text-slate-300">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <ChatUI
        messages={messages}
        currentStep={currentStep}
        value={inputValue}
        onValueChange={setInputValue}
        onSubmit={submitStep}
        isSubmitting={isSubmitting}
        progress={progress}
      />
    </div>
  );
}

export default Onboarding;
