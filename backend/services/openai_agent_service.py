import json
import os
from urllib import error, request

DEFAULT_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")
OPENAI_API_URL = "https://api.openai.com/v1/chat/completions"

AGENT_INSIGHT_SCHEMA = {
  "type": "object",
  "additionalProperties": False,
  "properties": {
    "title": {"type": "string"},
    "summary": {"type": "string"},
    "signal": {"type": "string", "enum": ["Strong", "Stable", "Fragile"]},
    "strengths": {
      "type": "array",
      "items": {"type": "string"},
      "minItems": 2,
      "maxItems": 2,
    },
    "watchouts": {
      "type": "array",
      "items": {"type": "string"},
      "minItems": 2,
      "maxItems": 2,
    },
    "next_step": {"type": "string"},
  },
  "required": ["title", "summary", "signal", "strengths", "watchouts", "next_step"],
}

ADVISOR_OUTPUT_SCHEMA = {
  "type": "object",
  "additionalProperties": False,
  "properties": {
    "advisor_brief": {
      "type": "object",
      "additionalProperties": False,
      "properties": {
        "headline": {"type": "string"},
        "summary": {"type": "string"},
        "tone": {"type": "string", "enum": ["Confident", "Balanced", "Urgent"]},
        "focus_areas": {
          "type": "array",
          "items": {"type": "string"},
          "minItems": 3,
          "maxItems": 3,
        },
      },
      "required": ["headline", "summary", "tone", "focus_areas"],
    },
    "recommendations": {
      "type": "array",
      "minItems": 3,
      "maxItems": 5,
      "items": {
        "type": "object",
        "additionalProperties": False,
        "properties": {
          "title": {"type": "string"},
          "description": {"type": "string"},
          "priority": {"type": "string", "enum": ["High", "Medium", "Low"]},
        },
        "required": ["title", "description", "priority"],
      },
    },
  },
  "required": ["advisor_brief", "recommendations"],
}


def openai_enabled():
  return bool(os.getenv("OPENAI_API_KEY"))


def call_chat_agent_text(system_prompt, conversation_messages, temperature=0.45):
  api_key = os.getenv("OPENAI_API_KEY")
  if not api_key:
    return None

  payload = {
    "model": os.getenv("LLM_MODEL", DEFAULT_MODEL),
    "temperature": temperature,
    "messages": [
      {
        "role": "system",
        "content": system_prompt,
      },
      *conversation_messages,
    ],
  }

  req = request.Request(
    OPENAI_API_URL,
    data=json.dumps(payload).encode("utf-8"),
    headers={
      "Authorization": f"Bearer {api_key}",
      "Content-Type": "application/json",
    },
    method="POST",
  )

  try:
    with request.urlopen(req, timeout=30) as response:
      body = json.loads(response.read().decode("utf-8"))
  except (error.HTTPError, error.URLError, TimeoutError, json.JSONDecodeError):
    return None

  try:
    message = body["choices"][0]["message"]
  except (KeyError, IndexError, TypeError):
    return None

  refusal = message.get("refusal")
  if refusal:
    return None

  content = message.get("content", "")
  if isinstance(content, list):
    content = "".join(
      part.get("text", "")
      for part in content
      if isinstance(part, dict)
    )

  return content if isinstance(content, str) and content.strip() else None


def call_structured_agent(agent_name, system_prompt, user_payload, schema, temperature=0.35):
  api_key = os.getenv("OPENAI_API_KEY")
  if not api_key:
    return None

  payload = {
    "model": os.getenv("LLM_MODEL", DEFAULT_MODEL),
    "temperature": temperature,
    "messages": [
      {
        "role": "system",
        "content": system_prompt,
      },
      {
        "role": "user",
        "content": json.dumps(user_payload, ensure_ascii=True),
      },
    ],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": f"{agent_name}_response",
        "strict": True,
        "schema": schema,
      },
    },
  }

  req = request.Request(
    OPENAI_API_URL,
    data=json.dumps(payload).encode("utf-8"),
    headers={
      "Authorization": f"Bearer {api_key}",
      "Content-Type": "application/json",
    },
    method="POST",
  )

  try:
    with request.urlopen(req, timeout=30) as response:
      body = json.loads(response.read().decode("utf-8"))
  except (error.HTTPError, error.URLError, TimeoutError, json.JSONDecodeError):
    return None

  try:
    message = body["choices"][0]["message"]
  except (KeyError, IndexError, TypeError):
    return None

  refusal = message.get("refusal")
  if refusal:
    return None

  content = message.get("content", "")
  if isinstance(content, list):
    content = "".join(
      part.get("text", "")
      for part in content
      if isinstance(part, dict)
    )

  if not isinstance(content, str) or not content.strip():
    return None

  try:
    return json.loads(content)
  except json.JSONDecodeError:
    return None


def normalize_agent_insight(candidate, fallback):
  if not isinstance(candidate, dict):
    return fallback

  title = str(candidate.get("title", "")).strip()
  summary = str(candidate.get("summary", "")).strip()
  signal = str(candidate.get("signal", "")).title()
  strengths = candidate.get("strengths", [])
  watchouts = candidate.get("watchouts", [])
  next_step = str(candidate.get("next_step", "")).strip()

  if signal not in {"Strong", "Stable", "Fragile"}:
    signal = fallback["signal"]

  if not title or not summary or not next_step:
    return fallback

  if not isinstance(strengths, list) or not isinstance(watchouts, list):
    return fallback

  clean_strengths = [str(item).strip() for item in strengths if str(item).strip()][:2]
  clean_watchouts = [str(item).strip() for item in watchouts if str(item).strip()][:2]

  if len(clean_strengths) != 2 or len(clean_watchouts) != 2:
    return fallback

  return {
    "title": title,
    "summary": summary,
    "signal": signal,
    "strengths": clean_strengths,
    "watchouts": clean_watchouts,
    "next_step": next_step,
  }


def normalize_advisor_output(candidate, fallback):
  if not isinstance(candidate, dict):
    return fallback

  advisor_brief = candidate.get("advisor_brief")
  recommendations = candidate.get("recommendations")

  if not isinstance(advisor_brief, dict) or not isinstance(recommendations, list):
    return fallback

  headline = str(advisor_brief.get("headline", "")).strip()
  summary = str(advisor_brief.get("summary", "")).strip()
  tone = str(advisor_brief.get("tone", "")).title()
  focus_areas = advisor_brief.get("focus_areas", [])

  if tone not in {"Confident", "Balanced", "Urgent"}:
    tone = fallback["advisor_brief"]["tone"]

  clean_focus_areas = [str(item).strip() for item in focus_areas if str(item).strip()][:3]
  if not headline or not summary or len(clean_focus_areas) != 3:
    return fallback

  clean_recommendations = []
  for item in recommendations[:5]:
    if not isinstance(item, dict):
      continue
    title = str(item.get("title", "")).strip()
    description = str(item.get("description", "")).strip()
    priority = str(item.get("priority", "Low")).title()
    if priority not in {"High", "Medium", "Low"}:
      priority = "Low"
    if title and description:
      clean_recommendations.append(
        {
          "title": title,
          "description": description,
          "priority": priority,
        }
      )

  if len(clean_recommendations) < 3:
    return fallback

  return {
    "advisor_brief": {
      "headline": headline,
      "summary": summary,
      "tone": tone,
      "focus_areas": clean_focus_areas,
    },
    "recommendations": clean_recommendations,
  }
