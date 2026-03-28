from services.sip_calculator import build_fire_projection, required_sip_for_target, years_to_target
from services.openai_agent_service import (
  AGENT_INSIGHT_SCHEMA,
  call_structured_agent,
  normalize_agent_insight,
)


def _fallback_fire_insight(profile, metrics):
  years_to_fire = metrics["years_to_fire"]
  if years_to_fire is not None and years_to_fire <= metrics["goal_years"]:
    signal = "Strong"
  elif years_to_fire is not None and years_to_fire <= metrics["goal_years"] + 5:
    signal = "Stable"
  else:
    signal = "Fragile"

  years_text = f"{years_to_fire:.2f} years" if years_to_fire is not None else "more than 50 years"

  return {
    "title": "FIRE trajectory check",
    "summary": (
      f"Your target corpus is INR {metrics['target_corpus']:.0f}. At your current surplus, your estimated "
      f"time to FIRE is {years_text}."
    ),
    "signal": signal,
    "strengths": [
      f"Current corpus already stands at INR {metrics['current_corpus']:.0f}.",
      f"Your monthly surplus is INR {metrics['current_monthly_surplus']:.0f}, which gives you investing room.",
    ],
    "watchouts": [
      f"The recommended SIP to hit the target horizon is INR {metrics['required_sip']:.0f}.",
      "A 12% annual return assumption is optimistic, so real outcomes can vary from this projection.",
    ],
    "next_step": "Compare your actual monthly surplus with the required SIP and close the gap before stretching for new goals.",
  }


def generate_fire_plan(profile, include_ai=True):
  yearly_expenses = profile["expenses"] * 12
  target_corpus = yearly_expenses * 25
  current_corpus = profile["savings"] + profile["investment"]
  annual_return = 0.12
  goal_years = min(max(50 - profile["age"], 10), 30)
  current_monthly_surplus = max(profile["salary"] - profile["expenses"], 0)

  required_sip = required_sip_for_target(
    target_corpus=target_corpus,
    current_corpus=current_corpus,
    annual_return=annual_return,
    years=goal_years,
  )

  years_to_fire = years_to_target(
    current_corpus=current_corpus,
    monthly_sip=current_monthly_surplus,
    target_corpus=target_corpus,
    annual_return=annual_return,
  )

  recommended_sip = required_sip if required_sip > 0 else current_monthly_surplus
  dataset = build_fire_projection(
    current_corpus=current_corpus,
    monthly_sip=recommended_sip,
    annual_return=annual_return,
    years=goal_years,
  )

  metrics = {
    "target_corpus": round(target_corpus, 2),
    "required_sip": round(required_sip, 2),
    "years_to_fire": years_to_fire,
    "goal_years": goal_years,
    "current_corpus": round(current_corpus, 2),
    "current_monthly_surplus": round(current_monthly_surplus, 2),
    "annual_return": annual_return,
    "dataset": dataset,
  }
  fallback = _fallback_fire_insight(profile, metrics)
  agent_insight = fallback

  if include_ai:
    candidate = call_structured_agent(
      "fire_agent",
      (
        "You are FinPilot's FIRE planning agent. "
        "Use only the supplied deterministic calculations and explain the user's financial independence trajectory. "
        "Keep the advice practical, grounded, and tied to the numbers."
      ),
      {
        "profile": profile,
        "fire_metrics": metrics,
      },
      AGENT_INSIGHT_SCHEMA,
    )
    agent_insight = normalize_agent_insight(candidate, fallback)

  return {
    **metrics,
    "agent_insight": agent_insight,
  }
