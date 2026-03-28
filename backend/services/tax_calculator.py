def calculate_tax_old_regime(annual_income):
  tax = 0

  if annual_income > 1000000:
    tax += (annual_income - 1000000) * 0.30
    annual_income = 1000000
  if annual_income > 500000:
    tax += (annual_income - 500000) * 0.20
    annual_income = 500000
  if annual_income > 250000:
    tax += (annual_income - 250000) * 0.05

  return round(tax, 2)


def calculate_tax_new_regime(annual_income):
  tax = 0
  slabs = [
    (1500000, 0.30),
    (1200000, 0.20),
    (900000, 0.15),
    (600000, 0.10),
    (300000, 0.05),
  ]

  for threshold, rate in slabs:
    if annual_income > threshold:
      tax += (annual_income - threshold) * rate
      annual_income = threshold

  return round(tax, 2)


def build_tax_plan(monthly_salary, monthly_expenses):
  annual_income = monthly_salary * 12
  annual_surplus = max((monthly_salary - monthly_expenses) * 12, 0)
  deduction_target = min(150000, annual_surplus * 0.5)

  old_regime_tax = calculate_tax_old_regime(annual_income)
  new_regime_tax = calculate_tax_new_regime(annual_income)
  optimized_old_tax = calculate_tax_old_regime(max(annual_income - deduction_target, 0))
  tax_saving = round(old_regime_tax - optimized_old_tax, 2)

  recommended_regime = "Old Regime" if optimized_old_tax <= new_regime_tax else "New Regime"

  return {
    "annual_income": round(annual_income, 2),
    "old_regime_tax": old_regime_tax,
    "new_regime_tax": new_regime_tax,
    "optimized_old_tax": optimized_old_tax,
    "tax_saving": tax_saving,
    "recommended_regime": recommended_regime,
    "deduction_target": round(deduction_target, 2),
    "suggestions": [
      {"instrument": "ELSS", "amount": round(deduction_target * 0.5, 2)},
      {"instrument": "PPF", "amount": round(deduction_target * 0.3, 2)},
      {"instrument": "NPS", "amount": round(deduction_target * 0.2, 2)},
    ],
  }
