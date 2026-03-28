from services.score_calculator import calculate_health_metrics
from services.openai_agent_service import (
  AGENT_INSIGHT_SCHEMA,
  call_structured_agent,
  normalize_agent_insight,
)


def _fallback_health_insight(profile, metrics):
  score = metrics["health_score"]
  emergency_gap = max(metrics["emergency_required"] - profile["savings"], 0)
  investment_ratio = (profile["investment"] / profile["salary"]) if profile["salary"] else 0

  if score >= 80:
    signal = "Strong"
  elif score >= 60:
    signal = "Stable"
  else:
    signal = "Fragile"

  return {
    "title": "Money health snapshot",
    "summary": (
      f"Your score is {score:.1f}/100. Emergency readiness and long-term investing are the biggest drivers "
      "of your current financial health."
    ),
    "signal": signal,
    "strengths": [
      f"Current savings cover INR {profile['savings']:.0f} of your emergency target.",
      f"Your investment base is INR {profile['investment']:.0f} with a {investment_ratio:.2f} salary ratio.",
    ],
    "watchouts": [
      f"You still need INR {emergency_gap:.0f} to fully fund a six-month emergency buffer.",
      "Insurance and debt scores are placeholders in this MVP, so real-life cover still needs manual review.",
    ],
    "next_step": "First close the emergency-fund gap, then increase monthly investing to keep the score durable.",
  }


def generate_health_score(profile, include_ai=True):
  metrics = calculate_health_metrics(
    salary=profile["salary"],
    expenses=profile["expenses"],
    savings=profile["savings"],
    investment=profile["investment"],
  )
  fallback = _fallback_health_insight(profile, metrics)
  agent_insight = fallback

  if include_ai:
    candidate = call_structured_agent(
      "health_agent",
      (
        "You are FinPilot's money-health agent for Indian users. "
        "Review only the provided deterministic metrics. "
        "Do not change the numbers. Explain the health signal clearly, concretely, and briefly."
      ),
      {
        "profile": profile,
        "health_metrics": metrics,
      },
      AGENT_INSIGHT_SCHEMA,
    )
    agent_insight = normalize_agent_insight(candidate, fallback)

  return {
    **metrics,
    "agent_insight": agent_insight,
  }
