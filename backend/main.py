import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from agents.chat_agent import generate_chat_reply
from agents.life_event_agent import generate_life_event_plan
from agents.portfolio_agent import generate_portfolio_xray
from agents.profiling_agent import build_profile_payload
from database import (
  add_chat_message,
  create_user,
  get_agent_insights,
  get_chat_history,
  get_financial_profile,
  get_recommendations,
  init_db,
  replace_agent_insights,
  replace_recommendations,
  upsert_financial_profile,
  user_exists,
)
from models.schemas import OnboardingRequest, RecalculateRequest
from models.schemas import (
  ChatAdvisorRequest,
  LifeEventAdviceRequest,
  NetWorthProjectionRequest,
  PortfolioAnalyzeRequest,
)
from services.networth_projection import build_networth_projection
from services.openai_agent_service import ai_enabled, get_ai_provider, get_ai_provider_label, openai_enabled

app = FastAPI(title="FinPilot API", version="1.0.0")

cors_origins = os.getenv("CORS_ORIGINS")
allow_origins = ["*"] if not cors_origins else [origin.strip() for origin in cors_origins.split(",") if origin.strip()]

app.add_middleware(
  CORSMiddleware,
  allow_origins=allow_origins,
  allow_credentials=False,
  allow_methods=["*"],
  allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
  init_db()


def build_dashboard_response(user_id, stored_profile):
  plan = build_profile_payload(stored_profile, include_ai=False)
  recommendations = get_recommendations(user_id)
  stored_insights = get_agent_insights(user_id)

  if stored_insights:
    for agent_name in ("health", "fire", "tax"):
      if agent_name in stored_insights:
        plan["agent_insights"][agent_name] = stored_insights[agent_name]
    if "advisor" in stored_insights:
      plan["advisor_brief"] = stored_insights["advisor"]

  return {
    "user_id": user_id,
    "profile": plan["profile"],
    "health": plan["health"],
    "fire": plan["fire"],
    "tax": plan["tax"],
    "advisor_brief": plan["advisor_brief"],
    "agent_insights": plan["agent_insights"],
    "recommendations": [
      {
        "title": recommendation["title"],
        "description": recommendation["description"],
        "priority": recommendation["priority"],
        "created_at": recommendation["created_at"],
      }
      for recommendation in recommendations
    ],
  }


@app.get("/")
def root():
  return {"message": "FinPilot backend is running."}


@app.get("/health")
def health():
  return {
    "status": "ok",
    "ai_enabled": ai_enabled(),
    "ai_provider": get_ai_provider(),
    "ai_provider_label": get_ai_provider_label(),
  }


@app.post("/onboarding")
def onboarding(payload: OnboardingRequest):
  user_id = create_user()
  plan = build_profile_payload(payload.model_dump())
  upsert_financial_profile(user_id, plan["profile"])
  replace_recommendations(user_id, plan["recommendations"])
  replace_agent_insights(
    user_id,
    {
      **plan["agent_insights"],
      "advisor": plan["advisor_brief"],
    },
  )

  dashboard = build_dashboard_response(user_id, plan["profile"])
  return {
    "message": "Financial plan created successfully.",
    "dashboard": dashboard,
  }


@app.get("/dashboard/{user_id}")
def get_dashboard(user_id: int):
  profile = get_financial_profile(user_id)

  if not profile:
    raise HTTPException(status_code=404, detail="User profile not found.")

  return build_dashboard_response(user_id, profile)


@app.post("/recalculate")
def recalculate(payload: RecalculateRequest):
  if not user_exists(payload.user_id):
    raise HTTPException(status_code=404, detail="User not found.")

  current_profile = get_financial_profile(payload.user_id)
  if not current_profile:
    raise HTTPException(status_code=404, detail="Financial profile not found.")

  updates = payload.model_dump(exclude_none=True)
  updates.pop("user_id", None)
  merged_profile = {
    **current_profile,
    **updates,
  }

  plan = build_profile_payload(merged_profile)
  upsert_financial_profile(payload.user_id, plan["profile"])
  replace_recommendations(payload.user_id, plan["recommendations"])
  replace_agent_insights(
    payload.user_id,
    {
      **plan["agent_insights"],
      "advisor": plan["advisor_brief"],
    },
  )

  dashboard = build_dashboard_response(payload.user_id, plan["profile"])
  return {
    "message": "Financial plan updated successfully.",
    "dashboard": dashboard,
  }


@app.get("/recommendations/{user_id}")
def recommendations(user_id: int):
  if not user_exists(user_id):
    raise HTTPException(status_code=404, detail="User not found.")

  return {
    "user_id": user_id,
    "recommendations": get_recommendations(user_id),
  }


@app.get("/chat/history/{user_id}")
def chat_history(user_id: int):
  if not user_exists(user_id):
    raise HTTPException(status_code=404, detail="User not found.")

  return {
    "user_id": user_id,
    "ai_enabled": ai_enabled(),
    "ai_provider": get_ai_provider(),
    "ai_provider_label": get_ai_provider_label(),
    "openai_enabled": openai_enabled(),
    "messages": get_chat_history(user_id),
  }


@app.post("/chat/advisor")
def chat_advisor(payload: ChatAdvisorRequest):
  if not user_exists(payload.user_id):
    raise HTTPException(status_code=404, detail="User not found.")

  profile = get_financial_profile(payload.user_id)
  if not profile:
    raise HTTPException(status_code=404, detail="Financial profile not found.")

  dashboard = build_dashboard_response(payload.user_id, profile)
  history = get_chat_history(payload.user_id, limit=12)

  user_message = add_chat_message(payload.user_id, "user", payload.message.strip())
  assistant_reply = generate_chat_reply(
    payload.message.strip(),
    dashboard,
    history,
  )
  assistant_message = add_chat_message(payload.user_id, "assistant", assistant_reply["content"])

  return {
    "user_id": payload.user_id,
    "ai_enabled": ai_enabled(),
    "ai_provider": get_ai_provider(),
    "ai_provider_label": get_ai_provider_label(),
    "openai_enabled": openai_enabled(),
    "response_source": assistant_reply["response_source"],
    "error_reason": assistant_reply.get("error_reason"),
    "user_message": user_message,
    "assistant_message": assistant_message,
  }


@app.post("/portfolio/analyze")
def analyze_portfolio(payload: PortfolioAnalyzeRequest):
  return generate_portfolio_xray(payload.model_dump())


@app.post("/networth/projection")
def networth_projection(payload: NetWorthProjectionRequest):
  return build_networth_projection(
    current_savings=payload.current_savings,
    monthly_sip=payload.monthly_sip,
    years=payload.years,
  )


@app.post("/life-event/advice")
def life_event_advice(payload: LifeEventAdviceRequest):
  return generate_life_event_plan(
    event_type=payload.event_type,
    amount=payload.amount,
  )
