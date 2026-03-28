from services.portfolio_analyzer import analyze_portfolio_allocation


def generate_portfolio_xray(payload):
  return analyze_portfolio_allocation(
    equity=payload["equity"],
    debt=payload["debt"],
    gold=payload["gold"],
    cash=payload["cash"],
  )
