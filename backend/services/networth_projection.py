def build_networth_projection(current_savings, monthly_sip, years, annual_return=0.12):
  monthly_rate = annual_return / 12
  projection = []

  for year in range(1, years + 1):
    months = year * 12
    compounded_current = current_savings * (1 + monthly_rate) ** months
    sip_future_value = (
      monthly_sip * months
      if monthly_rate == 0
      else monthly_sip * (((1 + monthly_rate) ** months - 1) / monthly_rate)
    )

    projection.append(
      {
        "year": year,
        "networth": round(compounded_current + sip_future_value, 2),
      }
    )

  return projection
