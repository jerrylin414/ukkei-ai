import base64
import logging
import time
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from app.deps import get_scam_checker
from app.schemas import ScamCheckResult
from app.services.scam_checker import ScamChecker

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["scam-check"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # LongCat 单张图片上限 10MB


@router.post("/scam-check", response_model=ScamCheckResult, summary="check a scam screenshot or text")
async def scam_check(
    file: UploadFile | None = File(default=None),
    text: str = Form(default=""),
    checker: ScamChecker = Depends(get_scam_checker),
):
    if not file and not text.strip():
        raise HTTPException(status_code=400, detail="请上传截图或输入消息内容")

    image_b64, mime = None, None
    if file:
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail="只支持 JPG / PNG / WebP / GIF 图片")
        data = await file.read()
        if len(data) > MAX_IMAGE_BYTES:
            raise HTTPException(status_code=400, detail="图片太大，上限 10MB")
        # 图片只在内存中处理，不落盘、不存储
        image_b64 = base64.b64encode(data).decode()
        mime = file.content_type

    request_id = uuid.uuid4().hex[:8]
    start = time.time()
    result = checker.check(text.strip(), image_b64, mime)
    logger.info("[api] id=%s risk=%s took=%.2fs", request_id, result.risk_level, time.time() - start)
    return result