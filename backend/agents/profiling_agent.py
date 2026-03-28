from agents.action_agent import generate_recommendations
from agents.fire_agent import generate_fire_plan
from agents.health_score_agent import generate_health_score
from agents.tax_agent import generate_tax_plan


def build_profile_payload(profile, include_ai=True):
  normalized = {
    "age": int(profile["age"]),
    "salary": float(profile["salary"]),
    "expenses": float(profile["expenses"]),
    "savings": float(profile["savings"]),
    "investment": float(profile["investment"]),
    "risk_level": profile["risk_level"],
    "goal": profile["goal"],
  }

  health = generate_health_score(normalized, include_ai=include_ai)
  fire = generate_fire_plan(normalized, include_ai=include_ai)
  tax = generate_tax_plan(normalized, include_ai=include_ai)
  advisor_output = generate_recommendations(
    normalized,
    health,
    fire,
    tax,
    include_ai=include_ai,
  )

  stored_profile = {
    **normalized,
    "health_score": health["health_score"],
    "fire_corpus": fire["target_corpus"],
    "required_sip": fire["required_sip"],
    "tax_saving": tax["tax_saving"],
    "emergency_required": health["emergency_required"],
  }

  return {
    "profile": stored_profile,
    "health": health,
    "fire": fire,
    "tax": tax,
    "recommendations": advisor_output["recommendations"],
    "advisor_brief": advisor_output["advisor_brief"],
    "agent_insights": {
      "health": health["agent_insight"],
      "fire": fire["agent_insight"],
      "tax": tax["agent_insight"],
    },
  }
