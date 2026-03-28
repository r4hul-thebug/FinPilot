from services.openai_agent_service import ai_enabled, call_chat_agent_text


def _fallback_chat_reply(message, dashboard, history):
  prompt = message.lower()
  profile = dashboard["profile"]
  fire = dashboard["fire"]
  tax = dashboard["tax"]
  top_recommendation = dashboard["recommendations"][0]["title"] if dashboard["recommendations"] else "Stay consistent"

  if "emergency" in prompt or "fund" in prompt:
    gap = max(profile["emergency_required"] - profile["savings"], 0)
    return (
      f"Your emergency target is INR {profile['emergency_required']:.0f} and your current savings are INR {profile['savings']:.0f}. "
      f"That leaves a gap of INR {gap:.0f}. I would prioritize closing that gap before taking new risk."
    )

  if "sip" in prompt or "invest" in prompt or "fire" in prompt:
    return (
      f"Your target FIRE corpus is INR {fire['target_corpus']:.0f}, and the recommended SIP for your target horizon is INR {fire['required_sip']:.0f}. "
      f"Right now your monthly surplus is INR {fire['current_monthly_surplus']:.0f}, so the key question is whether that surplus can reliably fund the SIP."
    )

  if "tax" in prompt or "80c" in prompt:
    return (
      f"FinPilot currently estimates an annual tax-saving opportunity of INR {tax['tax_saving']:.0f}. "
      f"The suggested 80C basket is spread across ELSS, PPF, and NPS, while the current regime recommendation is {tax['recommended_regime']}."
    )

  if "budget" in prompt or "expense" in prompt or "spend" in prompt:
    monthly_surplus = max(profile["salary"] - profile["expenses"], 0)
    return (
      f"Your monthly salary is INR {profile['salary']:.0f} and your expenses are INR {profile['expenses']:.0f}, leaving a surplus of INR {monthly_surplus:.0f}. "
      "I would protect that surplus first, then decide how much goes to emergency reserves versus investing."
    )

  history_note = ""
  if history:
    history_note = " Based on this conversation so far, I would keep your plan simple and execution-focused."

  return (
    f"Your current financial picture suggests the biggest priority is: {top_recommendation}.{history_note} "
    f"Given your goal of {profile['goal']}, I would focus on emergency readiness, investing consistency, and tax efficiency in that order."
  )


def generate_chat_reply(message, dashboard, history, include_ai=True):
  fallback = _fallback_chat_reply(message, dashboard, history)

  if not include_ai:
    return {
      "content": fallback,
      "response_source": "fallback_disabled",
    }

  if not ai_enabled():
    return {
      "content": fallback,
      "response_source": "fallback_no_api_key",
    }

  recent_history = [
    {
      "role": item["role"],
      "content": item["content"],
    }
    for item in history[-8:]
  ]

  candidate = call_chat_agent_text(
    system_prompt=(
      "You are FinPilot's conversational money mentor for Indian users. "
      "Answer using only the supplied profile, dashboard metrics, stored insights, recommendations, and recent chat history. "
      "Be practical, calm, and concise. Do not fabricate unavailable data, legal claims, or investment guarantees."
    ),
    conversation_messages=[
      {
        "role": "user",
        "content": (
          "Use this financial context while answering the user's latest question:\n"
          f"{dashboard}\n"
          f"Recent chat history: {recent_history}\n"
          f"Latest user message: {message}"
        ),
      }
    ],
    temperature=0.45,
  )

  candidate_content = candidate.get("content") if isinstance(candidate, dict) else None
  candidate_error = candidate.get("error") if isinstance(candidate, dict) else "Unknown chat agent error"

  if candidate_content and candidate_content.strip():
    return {
      "content": candidate_content.strip(),
      "response_source": "ai",
      "error_reason": None,
    }

  return {
    "content": fallback,
    "response_source": "fallback_api_error",
    "error_reason": candidate_error,
  }
