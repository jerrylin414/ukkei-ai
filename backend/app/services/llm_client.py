import json
import logging

from openai import OpenAI

from app.config import Settings
from app.prompts import SYSTEM_PROMPT

logger = logging.getLogger(__name__)

# mock 用嘅關鍵字，純粹俾本地 demo，唔係真判斷
MOCK_KEYWORDS = ["密碼", "驗證碼", "otp", "password", "點擊連結", "轉帳", "保證回報", "投資"]


class LLMClient:
    """封裝 LLM 調用。之後換 model / provider，改呢度就得。"""

    def __init__(self, settings: Settings):
        self.settings = settings
        self.client = None
        if not settings.mock:
            self.client = OpenAI(api_key=settings.api_key, base_url=settings.base_url)

    def check_scam(self, text: str, image_b64: str | None, mime: str | None, extra_note: str = "") -> str:
        if self.settings.mock:
            return self._mock_result(text)

        content: list[dict] = [{"type": "text", "text": text or "幫我睇下呢張截圖係咪詐騙"}]
        if image_b64:
            content.append({
                "type": "image_url",
                "image_url": {"url": f"data:{mime};base64,{image_b64}"},
            })
        if extra_note:
            content.append({"type": "text", "text": extra_note})

        resp = self.client.chat.completions.create(
            model=self.settings.model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": content},
            ],
            temperature=0.2,
            max_tokens=1024,
        )
        if resp.usage:
            logger.info("[llm] tokens in=%s out=%s", resp.usage.prompt_tokens, resp.usage.completion_tokens)
        return resp.choices[0].message.content or ""

    def _mock_result(self, text: str) -> str:
        hit = any(k in text.lower() for k in MOCK_KEYWORDS)
        result = {
            "risk_level": "high" if hit else "unknown",
            "summary": "（Mock）呢個訊息好可疑，唔好點連結住" if hit else "（Mock）資料唔夠，判斷唔到",
            "reasons": ["Mock 模式：命中可疑關鍵字"] if hit else ["Mock 模式：無真模型判斷"],
            "recommended_actions": ["唔好回覆", "打官方電話確認", "話俾屋企人知"],
            "should_alert_child": hit,
            "extracted_text": text or None,
        }
        return json.dumps(result, ensure_ascii=False)
