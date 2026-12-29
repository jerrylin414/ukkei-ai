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


class LifeChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[dict] = Field(default_factory=list)


class MemoryExtract(BaseModel):
    should_save: bool = True
    title: str
    summary: str
    mood: str = "平静"
    place: str | None = None
    people: list[str] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)


class LifeChatResult(BaseModel):
    reply: str
    memory: MemoryExtract
    mock: bool = False


class RecallRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    memories: list[dict] = Field(default_factory=list)
