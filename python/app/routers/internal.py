"""Java 侧内部接口。壳阶段只做桩，等真实信件理解接上再换实现。"""

import logging

from fastapi import APIRouter, File, UploadFile

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/internal", tags=["internal"])


@router.post("/letter-explain", summary="解释银行/政府/医院信件（壳阶段桩）")
async def letter_explain(file: UploadFile | None = File(default=None)):
    # 壳阶段固定返回 mock，标 mock=true，调用方不要当真
    logger.info("[internal] letter-explain stub, filename=%s", getattr(file, "filename", None))
    return {
        "mock": True,
        "summary": "這封信講的是要你在限期前交一筆款項，金額同日期要看清楚。",
        "key_points": ["應繳金額：HK$1,280", "限期：2027-01-15", "需要做的事：按指示繳費"],
        "deadline": "2027-01-15T00:00:00+08:00",
        "action_required": True,
        "risk_level": "medium",
    }

from app.deps import get_settings
from app.schemas import LifeChatRequest, RecallRequest
from app.services.life_memory import life_chat, recall
from fastapi import Depends


@router.post("/life/chat", summary="生活聊天 + 记忆提取")
def life_chat_endpoint(req: LifeChatRequest, settings=Depends(get_settings)):
    return life_chat(settings, req.message, req.history)


@router.post("/life/recall", summary="从生活记录里回忆检索")
def life_recall_endpoint(req: RecallRequest):
    return recall(req.question, req.memories)
