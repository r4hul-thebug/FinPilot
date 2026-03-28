import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from agents.profiling_agent import build_profile_payload
from database import (
  create_user,
  get_agent_insights,
  get_financial_profile,
  get_recommendations,
  init_db,
  replace_agent_insights,
  replace_recommendations,
  upsert_financial_profile,
  user_exists,
)
from models.schemas import OnboardingRequest, RecalculateRequest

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
  return {"status": "ok"}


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
