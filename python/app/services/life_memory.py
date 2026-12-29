"""生活记录 AI：聊天回复 + 记忆提取。mock 时用启发式，真模型时走 LLM JSON。"""
import json
import logging
import re

from app.config import Settings
from app.schemas import LifeChatResult, MemoryExtract

logger = logging.getLogger(__name__)

LIFE_PROMPT = """你是 Ukkei 日常的生活记录伙伴，陪年轻人聊天并帮他们记录生活。
语气自然、温暖、简短，像朋友，不要说教，不要假装是真人。
根据用户这句话判断是否值得保存为生活记录，并只输出 JSON：
{"reply":"聊天回复","memory":{"should_save":true,"title":"短标题","summary":"一句话摘要","mood":"心情","place":null,"people":[],"tags":[]}}
纯闲聊、提问可 should_save=false。不要编造用户没说过的人物、地点和事件。"""

MOODS = [("开心", ["开心", "高兴", "正", "好玩", "哈哈", "幸福"]), ("疲惫", ["累", "加班", "困", "攰"]),
         ("难过", ["难过", "伤心", "哭", "失望"]), ("期待", ["期待", "明天", "下周", "旅行"])]
PLACES = ["西贡", "尖沙咀", "中环", "铜锣湾", "旺角", "沙田", "大埔", "长洲", "迪士尼", "海洋公园", "公司", "屋企", "家里"]


def _mock(message: str) -> LifeChatResult:
    mood = next((m for m, ks in MOODS if any(k in message for k in ks)), "平静")
    place = next((p for p in PLACES if p in message), None)
    people = [p for p in ["女朋友", "男朋友", "妈妈", "爸爸", "朋友", "同事"] if p in message]
    tags = [t for t, ks in [("美食", ["吃", "饭", "海鲜", "咖啡"]), ("工作", ["加班", "公司", "开会"]),
                            ("出行", ["去", "旅行", "玩"]), ("运动", ["跑步", "健身", "训练"])] if any(k in message for k in ks)]
    title = re.sub(r"\s+", " ", message).strip()[:18] or "今日日常"
    reply = "记下来了。以后你问我，我会记得这一天。" if mood != "疲惫" else "辛苦了，我帮你记下今天。先好好休息。"
    return LifeChatResult(reply=reply, mock=True, memory=MemoryExtract(
        should_save=True, title=title, summary=message.strip()[:120], mood=mood,
        place=place, people=people, tags=tags or ["日常"]))


def life_chat(settings: Settings, message: str, history: list[dict]) -> LifeChatResult:
    if settings.mock:
        return _mock(message)
    from openai import OpenAI
    client = OpenAI(api_key=settings.api_key, base_url=settings.base_url, timeout=30)
    msgs = [{"role": "system", "content": LIFE_PROMPT}]
    for h in history[-8:]:
        if h.get("role") in {"user", "assistant"} and h.get("content"):
            msgs.append({"role": h["role"], "content": str(h["content"])[:1000]})
    msgs.append({"role": "user", "content": message})
    try:
        resp = client.chat.completions.create(model=settings.model, messages=msgs,
                                              temperature=0.6, max_tokens=800)
        data = json.loads(resp.choices[0].message.content or "{}")
        return LifeChatResult.model_validate(data)
    except Exception:
        logger.exception("life chat LLM failed, fallback mock")
        return _mock(message)


def recall(question: str, memories: list[dict]) -> dict:
    """壳阶段关键词检索；后期换 embedding + 向量库。"""
    words = [w for w in re.split(r"[\s，。？?、]+", question) if len(w) >= 2]
    scored = []
    for m in memories:
        text = " ".join(str(m.get(k, "")) for k in ("title", "summary", "content", "place", "mood"))
        score = sum(text.count(w) for w in words)
        if score:
            scored.append((score, m))
    scored.sort(key=lambda x: -x[0])
    hits = [m for _, m in scored[:5]]
    answer = "我帮你找到这些记录，看看是不是你想找的那一天。" if hits else "我暂时没找到相关记录，你可以换个关键词，或者先多记录几天。"
    return {"answer": answer, "hits": hits, "mock": True}
