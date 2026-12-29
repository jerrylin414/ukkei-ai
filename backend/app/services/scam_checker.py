import json
import logging

from pydantic import ValidationError

from app.schemas import ScamCheckResult
from app.services.llm_client import LLMClient

logger = logging.getLogger(__name__)


class ScamChecker:
    def __init__(self, llm: LLMClient):
        self.llm = llm

    def check(self, text: str, image_b64: str | None = None, mime: str | None = None) -> ScamCheckResult:
        # 最多試兩次：第二次提模型只輸出合法 JSON
        note = ""
        for _ in range(2):
            raw = self.llm.check_scam(text, image_b64, mime, extra_note=note)
            try:
                return ScamCheckResult.model_validate(self._parse_json(raw))
            except (json.JSONDecodeError, ValidationError) as e:
                logger.warning("[checker] bad model output: %s", e)
                note = "上次輸出唔係合法 JSON。今次只輸出 JSON，唔好加任何其他文字。"

        # 兩次都唔掂就回 unknown，唔好俾 500 用戶睇
        return ScamCheckResult(
            risk_level="unknown",
            summary="暫時判斷唔到，唔好點任何連結住",
            reasons=["系統未能完成判斷"],
            recommended_actions=["打官方電話確認", "話俾屋企人知"],
            should_alert_child=True,
        )

    @staticmethod
    def _parse_json(raw: str) -> dict:
        text = raw.strip()
        if text.startswith("```"):
            text = text.strip("`")
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
