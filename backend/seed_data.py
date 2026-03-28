from agents.profiling_agent import build_profile_payload
from database import (
  create_user,
  init_db,
  replace_agent_insights,
  replace_recommendations,
  upsert_financial_profile,
)


def seed():
  init_db()

  sample_profile = {
    "age": 29,
    "salary": 95000,
    "expenses": 42000,
    "savings": 180000,
    "investment": 320000,
    "risk_level": "Medium",
    "goal": "FIRE",
  }

  user_id = create_user()
  plan = build_profile_payload(sample_profile)
  upsert_financial_profile(user_id, plan["profile"])
  replace_recommendations(user_id, plan["recommendations"])
  replace_agent_insights(
    user_id,
    {
      **plan["agent_insights"],
      "advisor": plan["advisor_brief"],
    },
  )

  print(f"Seeded FinPilot demo user with user_id={user_id}")


if __name__ == "__main__":
  seed()
