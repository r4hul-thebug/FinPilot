def future_value_of_sip(monthly_sip, annual_return, years):
  """Compute SIP future value using FV = P * (((1 + r)^n - 1) / r)."""
  monthly_rate = annual_return / 12
  months = int(years * 12)

  if monthly_rate == 0:
    return monthly_sip * months

  return monthly_sip * (((1 + monthly_rate) ** months - 1) / monthly_rate)


def required_sip_for_target(target_corpus, current_corpus, annual_return, years):
  """
  Reverse the SIP future value formula after first growing the existing corpus.
  The current corpus compounds on its own, and SIP fills the remaining target gap.
  """
  monthly_rate = annual_return / 12
  months = int(years * 12)

  if months <= 0:
    return max(target_corpus - current_corpus, 0)

  future_current_corpus = current_corpus * (1 + monthly_rate) ** months
  remaining_target = max(target_corpus - future_current_corpus, 0)

  if monthly_rate == 0:
    return remaining_target / months

  sip_factor = (((1 + monthly_rate) ** months - 1) / monthly_rate)
  return remaining_target / sip_factor if sip_factor > 0 else 0


def build_fire_projection(current_corpus, monthly_sip, annual_return, years):
  monthly_rate = annual_return / 12
  dataset = []

  for year in range(years + 1):
    months = year * 12
    future_current_corpus = current_corpus * (1 + monthly_rate) ** months
    sip_future_value = future_value_of_sip(monthly_sip, annual_return, year)
    dataset.append(
      {
        "year": year,
        "corpus": round(future_current_corpus + sip_future_value, 2),
      }
    )

  return dataset


def years_to_target(current_corpus, monthly_sip, target_corpus, annual_return, max_years=50):
  if monthly_sip <= 0 and current_corpus < target_corpus:
    return None

  monthly_rate = annual_return / 12
  total_months = max_years * 12

  for month in range(total_months + 1):
    future_current_corpus = current_corpus * (1 + monthly_rate) ** month
    if monthly_rate == 0:
      sip_future_value = monthly_sip * month
    else:
      sip_future_value = monthly_sip * (((1 + monthly_rate) ** month - 1) / monthly_rate)

    if future_current_corpus + sip_future_value >= target_corpus:
      return round(month / 12, 2)

  return None

