from typing import Literal

from pydantic import BaseModel, Field


RiskLevel = Literal["Low", "Medium", "High"]
GoalType = Literal["Wealth", "House", "FIRE", "Travel"]


class FinancialProfileInput(BaseModel):
  age: int = Field(..., ge=18, le=100)
  salary: float = Field(..., ge=0)
  expenses: float = Field(..., ge=0)
  savings: float = Field(..., ge=0)
  investment: float = Field(..., ge=0)
  risk_level: RiskLevel
  goal: GoalType


class OnboardingRequest(FinancialProfileInput):
  pass


class RecalculateRequest(BaseModel):
  user_id: int = Field(..., ge=1)
  age: int | None = Field(default=None, ge=18, le=100)
  salary: float | None = Field(default=None, ge=0)
  expenses: float | None = Field(default=None, ge=0)
  savings: float | None = Field(default=None, ge=0)
  investment: float | None = Field(default=None, ge=0)
  risk_level: RiskLevel | None = None
  goal: GoalType | None = None

