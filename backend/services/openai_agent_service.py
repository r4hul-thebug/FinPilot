import json
import os
from urllib import error, parse, request

DEFAULT_OPENAI_MODEL = "gpt-4o-mini"
DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
OPENAI_API_URL = "https://api.openai.com/v1/chat/completions"
GEMINI_API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"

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


def _clean_env(name):
  value = os.getenv(name, "")
  return value.strip() if isinstance(value, str) else ""


def _get_openai_api_key():
  return _clean_env("OPENAI_API_KEY")


def _get_gemini_api_key():
  return _clean_env("GEMINI_API_KEY") or _clean_env("GOOGLE_API_KEY")


def get_ai_provider():
  explicit_provider = _clean_env("LLM_PROVIDER").lower()
  if explicit_provider in {"gemini", "openai"}:
    return explicit_provider

  if _get_gemini_api_key():
    return "gemini"

  if _get_openai_api_key():
    return "openai"

  return None


def get_ai_provider_label():
  provider = get_ai_provider()
  if provider == "gemini":
    return "Gemini"
  if provider == "openai":
    return "OpenAI"
  return "Unavailable"


def ai_enabled():
  return bool(get_ai_provider())


def openai_enabled():
  return ai_enabled()


def _resolve_model(provider):
  provider_specific_model = _clean_env("GEMINI_MODEL") if provider == "gemini" else _clean_env("OPENAI_MODEL")
  generic_model = _clean_env("LLM_MODEL")

  if provider_specific_model:
    return provider_specific_model

  if generic_model:
    generic_lower = generic_model.lower()
    if provider == "gemini":
      if "gemini" in generic_lower:
        return generic_model
    elif "gemini" not in generic_lower:
      return generic_model

  model_name = DEFAULT_GEMINI_MODEL if provider == "gemini" else DEFAULT_OPENAI_MODEL
  return model_name


def _normalize_gemini_model_name(model_name):
  clean_model_name = str(model_name or "").strip()
  if clean_model_name.startswith("models/"):
    return clean_model_name.split("models/", 1)[1]
  return clean_model_name


def _extract_error_message(payload):
  if not isinstance(payload, dict):
    return None

  error_payload = payload.get("error")
  if not isinstance(error_payload, dict):
    return None

  message = error_payload.get("message")
  error_type = error_payload.get("type") or error_payload.get("status")
  code = error_payload.get("code")

  parts = [str(part).strip() for part in [error_type, code, message] if part]
  return " | ".join(parts) if parts else None


def _extract_text_content(content):
  if isinstance(content, str):
    return content

  if isinstance(content, list):
    return "".join(
      part.get("text", "")
      for part in content
      if isinstance(part, dict)
    )

  return str(content or "")


def _build_gemini_contents(conversation_messages):
  contents = []

  for message in conversation_messages:
    if not isinstance(message, dict):
      continue

    role = "model" if message.get("role") == "assistant" else "user"
    text = _extract_text_content(message.get("content", "")).strip()
    if not text:
      continue

    contents.append(
      {
        "role": role,
        "parts": [{"text": text}],
      }
    )

  return contents or [{"role": "user", "parts": [{"text": "Please continue."}]}]


def _extract_gemini_text(body):
  if not isinstance(body, dict):
    return None

  candidates = body.get("candidates")
  if not isinstance(candidates, list) or not candidates:
    return None

  first_candidate = candidates[0]
  content = first_candidate.get("content", {})
  parts = content.get("parts", []) if isinstance(content, dict) else []

  text_parts = [
    str(part.get("text", "")).strip()
    for part in parts
    if isinstance(part, dict) and str(part.get("text", "")).strip()
  ]
  if text_parts:
    return "\n".join(text_parts).strip()

  return None


def _extract_gemini_response_error(body):
  if not isinstance(body, dict):
    return None

  prompt_feedback = body.get("promptFeedback")
  if isinstance(prompt_feedback, dict):
    block_reason = prompt_feedback.get("blockReason")
    block_message = prompt_feedback.get("blockReasonMessage")
    if block_reason or block_message:
      return " | ".join(str(part).strip() for part in [block_reason, block_message] if part)

  candidates = body.get("candidates")
  if isinstance(candidates, list) and candidates:
    finish_reason = candidates[0].get("finishReason")
    if finish_reason and finish_reason != "STOP":
      return f"finishReason: {finish_reason}"

  return None


def _call_openai_chat(system_prompt, conversation_messages, temperature):
  api_key = _get_openai_api_key()
  if not api_key:
    return {
      "content": None,
      "error": "OPENAI_API_KEY missing",
    }

  payload = {
    "model": _resolve_model("openai"),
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
  except error.HTTPError as exc:
    try:
      error_body = json.loads(exc.read().decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
      error_body = None
    error_message = _extract_error_message(error_body) or f"HTTPError {exc.code}"
    print(f"[OpenAI][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }
  except error.URLError as exc:
    error_message = f"URLError: {exc.reason}"
    print(f"[OpenAI][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }
  except TimeoutError:
    error_message = "TimeoutError: OpenAI request timed out"
    print(f"[OpenAI][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }
  except json.JSONDecodeError:
    error_message = "JSONDecodeError: invalid JSON from OpenAI"
    print(f"[OpenAI][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }

  try:
    message = body["choices"][0]["message"]
  except (KeyError, IndexError, TypeError):
    error_message = "Malformed OpenAI chat response"
    print(f"[OpenAI][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }

  refusal = message.get("refusal")
  if refusal:
    error_message = f"Model refusal: {refusal}"
    print(f"[OpenAI][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }

  content = _extract_text_content(message.get("content", ""))
  if isinstance(content, str) and content.strip():
    return {
      "content": content,
      "error": None,
    }

  error_message = "Empty OpenAI chat content"
  print(f"[OpenAI][chat] request failed: {error_message}")
  return {
    "content": None,
    "error": error_message,
  }


def _call_gemini_chat(system_prompt, conversation_messages, temperature):
  api_key = _get_gemini_api_key()
  if not api_key:
    return {
      "content": None,
      "error": "GEMINI_API_KEY missing",
    }

  model = _normalize_gemini_model_name(_resolve_model("gemini"))
  payload = {
    "systemInstruction": {
      "parts": [{"text": system_prompt}],
    },
    "contents": _build_gemini_contents(conversation_messages),
    "generationConfig": {
      "temperature": temperature,
      "maxOutputTokens": 1024,
    },
  }

  req = request.Request(
    GEMINI_API_URL_TEMPLATE.format(model=parse.quote(model, safe=""), api_key=parse.quote(api_key, safe="")),
    data=json.dumps(payload).encode("utf-8"),
    headers={
      "Content-Type": "application/json",
    },
    method="POST",
  )

  try:
    with request.urlopen(req, timeout=30) as response:
      body = json.loads(response.read().decode("utf-8"))
  except error.HTTPError as exc:
    try:
      error_body = json.loads(exc.read().decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
      error_body = None
    error_message = _extract_error_message(error_body) or f"HTTPError {exc.code}"
    print(f"[Gemini][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }
  except error.URLError as exc:
    error_message = f"URLError: {exc.reason}"
    print(f"[Gemini][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }
  except TimeoutError:
    error_message = "TimeoutError: Gemini request timed out"
    print(f"[Gemini][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }
  except json.JSONDecodeError:
    error_message = "JSONDecodeError: invalid JSON from Gemini"
    print(f"[Gemini][chat] request failed: {error_message}")
    return {
      "content": None,
      "error": error_message,
    }

  content = _extract_gemini_text(body)
  if content:
    return {
      "content": content,
      "error": None,
    }

  error_message = _extract_gemini_response_error(body) or "Empty Gemini chat content"
  print(f"[Gemini][chat] request failed: {error_message}")
  return {
    "content": None,
    "error": error_message,
  }


def call_chat_agent_text(system_prompt, conversation_messages, temperature=0.45):
  provider = get_ai_provider()
  if provider == "gemini":
    return _call_gemini_chat(system_prompt, conversation_messages, temperature)
  if provider == "openai":
    return _call_openai_chat(system_prompt, conversation_messages, temperature)

  return {
    "content": None,
    "error": "No AI provider configured",
  }


def _call_openai_structured(agent_name, system_prompt, user_payload, schema, temperature):
  api_key = _get_openai_api_key()
  if not api_key:
    return None

  payload = {
    "model": _resolve_model("openai"),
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
  except error.HTTPError as exc:
    try:
      error_body = json.loads(exc.read().decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
      error_body = None
    error_message = _extract_error_message(error_body) or f"HTTPError {exc.code}"
    print(f"[OpenAI][{agent_name}] request failed: {error_message}")
    return None
  except error.URLError as exc:
    print(f"[OpenAI][{agent_name}] request failed: URLError: {exc.reason}")
    return None
  except TimeoutError:
    print(f"[OpenAI][{agent_name}] request failed: TimeoutError")
    return None
  except json.JSONDecodeError:
    print(f"[OpenAI][{agent_name}] request failed: JSONDecodeError")
    return None

  try:
    message = body["choices"][0]["message"]
  except (KeyError, IndexError, TypeError):
    return None

  refusal = message.get("refusal")
  if refusal:
    return None

  content = _extract_text_content(message.get("content", ""))
  if not isinstance(content, str) or not content.strip():
    return None

  try:
    return json.loads(content)
  except json.JSONDecodeError:
    return None


def _call_gemini_structured(agent_name, system_prompt, user_payload, schema, temperature):
  api_key = _get_gemini_api_key()
  if not api_key:
    return None

  model = _normalize_gemini_model_name(_resolve_model("gemini"))
  payload = {
    "systemInstruction": {
      "parts": [{"text": system_prompt}],
    },
    "contents": [
      {
        "role": "user",
        "parts": [{"text": json.dumps(user_payload, ensure_ascii=True)}],
      }
    ],
    "generationConfig": {
      "temperature": temperature,
      "responseMimeType": "application/json",
      "responseJsonSchema": schema,
      "maxOutputTokens": 1024,
    },
  }

  req = request.Request(
    GEMINI_API_URL_TEMPLATE.format(model=parse.quote(model, safe=""), api_key=parse.quote(api_key, safe="")),
    data=json.dumps(payload).encode("utf-8"),
    headers={
      "Content-Type": "application/json",
    },
    method="POST",
  )

  try:
    with request.urlopen(req, timeout=30) as response:
      body = json.loads(response.read().decode("utf-8"))
  except error.HTTPError as exc:
    try:
      error_body = json.loads(exc.read().decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
      error_body = None
    error_message = _extract_error_message(error_body) or f"HTTPError {exc.code}"
    print(f"[Gemini][{agent_name}] request failed: {error_message}")
    return None
  except error.URLError as exc:
    print(f"[Gemini][{agent_name}] request failed: URLError: {exc.reason}")
    return None
  except TimeoutError:
    print(f"[Gemini][{agent_name}] request failed: TimeoutError")
    return None
  except json.JSONDecodeError:
    print(f"[Gemini][{agent_name}] request failed: JSONDecodeError")
    return None

  content = _extract_gemini_text(body)
  if not content:
    error_message = _extract_gemini_response_error(body) or "Empty Gemini structured content"
    print(f"[Gemini][{agent_name}] request failed: {error_message}")
    return None

  try:
    return json.loads(content)
  except json.JSONDecodeError:
    print(f"[Gemini][{agent_name}] request failed: JSONDecodeError parsing model output")
    return None


def call_structured_agent(agent_name, system_prompt, user_payload, schema, temperature=0.35):
  provider = get_ai_provider()
  if provider == "gemini":
    return _call_gemini_structured(agent_name, system_prompt, user_payload, schema, temperature)
  if provider == "openai":
    return _call_openai_structured(agent_name, system_prompt, user_payload, schema, temperature)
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
