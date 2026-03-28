def analyze_portfolio_allocation(equity, debt, gold, cash):
  total = equity + debt + gold + cash

  if total <= 0:
    return {
      "total_value": 0,
      "allocation_percentages": {
        "equity": 0,
        "debt": 0,
        "gold": 0,
        "cash": 0,
      },
      "diversification_score": 0,
      "recommendation_text": "Add your current holdings to see diversification insights and allocation guidance.",
    }

  allocation_percentages = {
    "equity": round((equity / total) * 100, 2),
    "debt": round((debt / total) * 100, 2),
    "gold": round((gold / total) * 100, 2),
    "cash": round((cash / total) * 100, 2),
  }

  non_zero_assets = sum(1 for value in allocation_percentages.values() if value > 0)
  max_allocation = max(allocation_percentages.values())
  equity_share = allocation_percentages["equity"]

  if equity_share > 70:
    diversification_score = 60
    recommendation_text = (
      "Your portfolio is heavily tilted toward equity. Add debt, gold, or cash buffers to reduce concentration risk."
    )
  elif 40 <= equity_share <= 70:
    diversification_score = 85
    recommendation_text = (
      "Your equity exposure is in a healthy range. Fine-tune debt and gold exposure to improve balance further."
    )
  elif max_allocation <= 40 and non_zero_assets >= 3:
    diversification_score = 95
    recommendation_text = (
      "Your portfolio looks well diversified across asset classes. Stay disciplined and rebalance periodically."
    )
  else:
    diversification_score = 85
    recommendation_text = (
      "You have a decent spread of assets. Increase exposure to underrepresented buckets for a more resilient mix."
    )

  return {
    "total_value": round(total, 2),
    "allocation_percentages": allocation_percentages,
    "diversification_score": diversification_score,
    "recommendation_text": recommendation_text,
  }
