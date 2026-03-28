from services.tax_calculator import build_tax_plan
from services.openai_agent_service import (
  AGENT_INSIGHT_SCHEMA,
  call_structured_agent,
  normalize_agent_insight,
)


def _fallback_tax_insight(metrics):
  signal = "Strong" if metrics["tax_saving"] >= 30000 else "Stable" if metrics["tax_saving"] > 0 else "Fragile"
  savings_instruments = ", ".join(item["instrument"] for item in metrics["suggestions"])

  return {
    "title": "Tax posture snapshot",
    "summary": (
      f"The current recommendation leans toward {metrics['recommended_regime']}, with an estimated "
      f"tax-saving opportunity of INR {metrics['tax_saving']:.0f}."
    ),
    "signal": signal,
    "strengths": [
      f"You can potentially direct INR {metrics['deduction_target']:.0f} into 80C instruments.",
      f"The suggested mix uses {savings_instruments} for diversification across tax-saving options.",
    ],
    "watchouts": [
      "The calculation uses simplified slabs and does not include cess, surcharge, or employer-specific deductions.",
      "Regime choice can change if your deduction profile changes materially during the year.",
    ],
    "next_step": "Validate the recommended regime with your real payroll structure, then automate the 80C mix if it still makes sense.",
  }


def generate_tax_plan(profile, include_ai=True):
  metrics = build_tax_plan(
    monthly_salary=profile["salary"],
    monthly_expenses=profile["expenses"],
  )
  fallback = _fallback_tax_insight(metrics)
  agent_insight = fallback

  if include_ai:
    candidate = call_structured_agent(
      "tax_agent",
      (
        "You are FinPilot's Indian tax optimization agent. "
        "Work only from the provided simplified tax calculations and suggested 80C basket. "
        "Explain the recommendation crisply and avoid inventing unsupported tax rules."
      ),
      {
        "profile": profile,
        "tax_metrics": metrics,
      },
      AGENT_INSIGHT_SCHEMA,
    )
    agent_insight = normalize_agent_insight(candidate, fallback)

  return {
    **metrics,
    "agent_insight": agent_insight,
  }
