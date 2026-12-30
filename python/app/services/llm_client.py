import json
import logging

from openai import OpenAI

from app.config import Settings
from app.prompts import SYSTEM_PROMPT

logger = logging.getLogger(__name__)

# mock 模式使用的关键词，仅供本地演示，不是真实判断
MOCK_KEYWORDS = ["密码", "验证码", "otp", "password", "点击链接", "转账", "保证回报", "投资"]


class LLMClient:
    """封装 LLM 调用。以后更换模型或供应商，只需修改这里。"""

    def __init__(self, settings: Settings):
        self.settings = settings
        self.client = None
        if not settings.mock:
            self.client = OpenAI(api_key=settings.api_key, base_url=settings.base_url)

    def check_scam(self, text: str, image_b64: str | None, mime: str | None, extra_note: str = "") -> str:
        if self.settings.mock:
            return self._mock_result(text)

        content: list[dict] = [{"type": "text", "text": text or "请帮我判断这张截图是否涉及诈骗"}]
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
            "summary": "（Mock）这条消息非常可疑，请勿点击链接" if hit else "（Mock）资料不足，无法判断",
            "reasons": ["Mock 模式：命中可疑關鍵字"] if hit else ["Mock 模式：無真模型判斷"],
            "recommended_actions": ["不要回复", "拨打官方电话确认", "告知家人"],
            "should_alert_child": hit,
            "extracted_text": text or None,
        }
        return json.dumps(result, ensure_ascii=False)
