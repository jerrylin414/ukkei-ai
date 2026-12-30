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
        # 最多尝试两次，第二次提醒模型只输出合法 JSON
        note = ""
        for _ in range(2):
            raw = self.llm.check_scam(text, image_b64, mime, extra_note=note)
            try:
                return ScamCheckResult.model_validate(self._parse_json(raw))
            except (json.JSONDecodeError, ValidationError) as e:
                logger.warning("[checker] bad model output: %s", e)
                note = "上次输出不是合法 JSON。这次只输出 JSON，不要添加任何其他文字。"

        # 两次都失败则返回 unknown，不要向用户返回 500
        return ScamCheckResult(
            risk_level="unknown",
            summary="暂时无法判断，请勿点击任何链接",
            reasons=["系统未能完成判断"],
            recommended_actions=["拨打官方电话确认", "告知家人"],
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
