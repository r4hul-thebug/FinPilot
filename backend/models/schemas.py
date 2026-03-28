from typing import Literal

from pydantic import BaseModel, Field


RiskLevel = Literal["Low", "Medium", "High"]
GoalType = Literal["Wealth", "House", "FIRE", "Travel"]
LifeEventType = Literal["bonus", "marriage", "new_job", "child", "job_loss"]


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


class PortfolioAnalyzeRequest(BaseModel):
  equity: float = Field(..., ge=0)
  debt: float = Field(..., ge=0)
  gold: float = Field(..., ge=0)
  cash: float = Field(..., ge=0)


class NetWorthProjectionRequest(BaseModel):
  current_savings: float = Field(..., ge=0)
  monthly_sip: float = Field(..., ge=0)
  years: int = Field(..., ge=1, le=40)


class LifeEventAdviceRequest(BaseModel):
  event_type: LifeEventType
  amount: float | None = Field(default=None, ge=0)


class ChatAdvisorRequest(BaseModel):
  user_id: int = Field(..., ge=1)
  message: str = Field(..., min_length=1, max_length=2000)
