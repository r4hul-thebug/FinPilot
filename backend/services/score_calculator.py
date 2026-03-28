def calculate_health_metrics(salary, expenses, savings, investment):
  emergency_required = expenses * 6
  score_emergency = (
    min(savings / emergency_required, 1) * 30 if emergency_required > 0 else 30
  )

  ratio = investment / salary if salary > 0 else 0
  score_investment = min(ratio / 0.2, 1) * 25 if salary > 0 else 0

  score_retirement = 25 if investment > 0 else 10
  score_insurance = 10
  score_debt = 10

  health_score = score_emergency + score_investment + score_retirement + score_insurance + score_debt

  return {
    "health_score": round(health_score, 2),
    "emergency_required": round(emergency_required, 2),
    "breakdown": [
      {"label": "Emergency Fund", "score": round(score_emergency, 2), "max_score": 30},
      {"label": "Investment Ratio", "score": round(score_investment, 2), "max_score": 25},
      {"label": "Retirement Readiness", "score": round(score_retirement, 2), "max_score": 25},
      {"label": "Insurance Cover", "score": round(score_insurance, 2), "max_score": 10},
      {"label": "Debt Hygiene", "score": round(score_debt, 2), "max_score": 10},
    ],
  }

