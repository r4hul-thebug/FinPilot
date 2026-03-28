from services.openai_agent_service import (
  ADVISOR_OUTPUT_SCHEMA,
  call_structured_agent,
  normalize_advisor_output,
)


def _fallback_recommendations(profile, health, fire, tax):
  recommendations = []

  if profile["savings"] < health["emergency_required"]:
    recommendations.append(
      {
        "title": "Build your emergency runway",
        "description": "Direct surplus into cash reserves until you hold at least six months of expenses.",
        "priority": "High",
      }
    )

  if profile["salary"] > 0 and (profile["investment"] / profile["salary"]) < 0.2:
    recommendations.append(
      {
        "title": "Increase your monthly SIP",
        "description": "Your current investment ratio is below the 20% benchmark. Raise monthly SIPs to strengthen long-term wealth creation.",
        "priority": "High",
      }
    )

  if (profile["salary"] - profile["expenses"]) < (profile["salary"] * 0.2):
    recommendations.append(
      {
        "title": "Reduce discretionary spending",
        "description": "Your monthly surplus is tight. Trim flexible expenses so more of your income flows toward savings and investing.",
        "priority": "Medium",
      }
    )

  recommendations.append(
    {
      "title": "Protect income with insurance",
      "description": "Add adequate health and term insurance cover so a single emergency does not derail your financial plan.",
      "priority": "Medium",
    }
  )

  if tax["deduction_target"] > 0:
    recommendations.append(
      {
        "title": "Use your 80C headroom",
        "description": f"Deploy up to INR {tax['deduction_target']:.0f} across ELSS, PPF, and NPS to improve efficiency under the old regime.",
        "priority": "Low",
      }
    )

  if fire["years_to_fire"] is None or fire["years_to_fire"] > fire["goal_years"]:
    recommendations.append(
      {
        "title": "Rebalance for your FIRE timeline",
        "description": "Your current surplus does not hit the chosen FIRE horizon. Increase SIPs or reduce expenses to close the gap.",
        "priority": "High",
      }
    )

  return recommendations[:5]


def _fallback_advisor_output(profile, health, fire, tax):
  recommendations = _fallback_recommendations(profile, health, fire, tax)
  focus_areas = [item["title"] for item in recommendations[:3]]
  while len(focus_areas) < 3:
    focus_areas.append("Stay consistent with your plan")

  if health["health_score"] >= 80:
    tone = "Confident"
  elif health["health_score"] >= 60:
    tone = "Balanced"
  else:
    tone = "Urgent"

  return {
    "advisor_brief": {
      "headline": "Your financial plan is clear, but execution order matters.",
      "summary": (
        f"Prioritize your emergency buffer, monthly investing rhythm, and tax efficiency in that order so your {profile['goal']} goal stays realistic."
      ),
      "tone": tone,
      "focus_areas": focus_areas[:3],
    },
    "recommendations": recommendations,
  }


def generate_recommendations(profile, health, fire, tax, include_ai=True):
  fallback = _fallback_advisor_output(profile, health, fire, tax)

  if include_ai:
    candidate = call_structured_agent(
      "advisor_agent",
      (
        "You are FinPilot's lead financial mentor. "
        "Synthesize the health, FIRE, and tax agent findings into a crisp advisor brief and 3-5 ranked actions. "
        "Use only the supplied data and keep every recommendation actionable for an Indian retail user."
      ),
      {
        "profile": profile,
        "health_metrics": health,
        "fire_metrics": fire,
        "tax_metrics": tax,
        "health_insight": health["agent_insight"],
        "fire_insight": fire["agent_insight"],
        "tax_insight": tax["agent_insight"],
      },
      ADVISOR_OUTPUT_SCHEMA,
    )
    return normalize_advisor_output(candidate, fallback)

  return fallback
