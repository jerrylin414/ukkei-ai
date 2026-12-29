from typing import Literal

from pydantic import BaseModel, Field


class ScamCheckResult(BaseModel):
    # 模型回傳嘅固定格式，唔啱 format 就會俾 Pydantic 擋住
    risk_level: Literal["low", "medium", "high", "unknown"]
    summary: str
    reasons: list[str] = Field(default_factory=list)
    recommended_actions: list[str] = Field(default_factory=list)
    should_alert_child: bool = False
    extracted_text: str | None = None
