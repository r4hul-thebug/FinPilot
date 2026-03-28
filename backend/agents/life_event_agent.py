def generate_life_event_plan(event_type, amount=None):
  amount = float(amount or 0)

  event_plans = {
    "bonus": {
      "headline": "Turn your bonus into momentum, not lifestyle drift.",
      "summary": "Use your bonus to strengthen wealth creation, safety, and tax efficiency in one move.",
      "allocations": [
        {"label": "Investments", "percentage": 40},
        {"label": "Emergency Fund", "percentage": 30},
        {"label": "Tax Saving", "percentage": 20},
        {"label": "Lifestyle", "percentage": 10},
      ],
      "action_items": [
        "Move the investment slice into diversified SIPs or long-term holdings.",
        "Top up emergency reserves until six months of expenses are covered.",
        "Use the tax-saving slice for instruments like ELSS, PPF, or NPS.",
      ],
    },
    "marriage": {
      "headline": "Protect liquidity before committing to large event costs.",
      "summary": "Marriage planning should balance celebration, contingency planning, and continued long-term investing.",
      "allocations": [
        {"label": "Wedding Buffer", "percentage": 35},
        {"label": "Emergency Fund", "percentage": 25},
        {"label": "Investments", "percentage": 25},
        {"label": "Insurance and Admin", "percentage": 15},
      ],
      "action_items": [
        "Keep a clear event budget to avoid debt-led overspending.",
        "Maintain or rebuild emergency cash before making large discretionary spends.",
        "Review health and term insurance once household responsibilities increase.",
      ],
    },
    "new_job": {
      "headline": "Use the salary jump to upgrade your system, not just your spending.",
      "summary": "A new job is the best moment to automate a stronger savings and investing plan.",
      "allocations": [
        {"label": "SIP Increase", "percentage": 50},
        {"label": "Emergency Fund", "percentage": 20},
        {"label": "Skill Growth", "percentage": 20},
        {"label": "Lifestyle Upgrade", "percentage": 10},
      ],
      "action_items": [
        "Increase SIPs before lifestyle inflation catches up.",
        "Direct the emergency slice toward cash or liquid savings.",
        "Reserve part of the gain for upskilling and career resilience.",
      ],
    },
    "child": {
      "headline": "A child changes cash-flow planning more than most people expect.",
      "summary": "Prepare for a child by building flexibility into savings, protection, and future planning.",
      "allocations": [
        {"label": "Emergency Fund", "percentage": 35},
        {"label": "Child Future Fund", "percentage": 25},
        {"label": "Insurance Cover", "percentage": 25},
        {"label": "Flexible Buffer", "percentage": 15},
      ],
      "action_items": [
        "Increase liquid reserves for medical and lifestyle surprises.",
        "Start a dedicated future fund instead of mixing goals together.",
        "Review family health cover and term insurance immediately.",
      ],
    },
    "job_loss": {
      "headline": "Cash preservation matters more than return chasing right now.",
      "summary": "During job loss, protect runway, cut optional burn, and pause aggressive investing until income stabilizes.",
      "allocations": [
        {"label": "Emergency Fund", "percentage": 70},
        {"label": "Essential Bills", "percentage": 20},
        {"label": "Upskilling and Search", "percentage": 10},
      ],
      "action_items": [
        "Pause SIPs temporarily and redirect cash toward runway.",
        "Cut non-essential spending immediately.",
        "Track monthly burn so you know exactly how many months of runway remain.",
      ],
    },
  }

  plan = event_plans[event_type]
  allocation_breakdown = [
    {
      **allocation,
      "amount": round((amount * allocation["percentage"]) / 100, 2) if amount > 0 else None,
    }
    for allocation in plan["allocations"]
  ]

  return {
    "event_type": event_type,
    "headline": plan["headline"],
    "summary": plan["summary"],
    "amount_considered": round(amount, 2) if amount > 0 else None,
    "allocation_breakdown": allocation_breakdown,
    "action_items": plan["action_items"],
  }
