import base64
import time
import uuid
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.config import get_settings
from app.schemas import ScamCheckResult
from app.services.llm_client import LLMClient
from app.services.scam_checker import ScamChecker

app = FastAPI(title="Ukkei AI")

# dev 階段先全開 CORS，上線再收窄
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # LongCat 單張上限 10MB
INDEX_HTML = Path(__file__).resolve().parents[2] / "frontend" / "index.html"


@app.get("/health")
def health():
    settings = get_settings()
    return {"status": "ok", "mock_mode": settings.mock, "model": settings.model}


@app.post("/api/scam-check", response_model=ScamCheckResult)
async def scam_check(file: UploadFile | None = File(default=None), text: str = Form(default="")):
    if not file and not text.strip():
        raise HTTPException(status_code=400, detail="請上傳截圖或者輸入訊息內容")

    image_b64, mime = None, None
    if file:
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail="只支援 JPG / PNG / WebP / GIF 圖片")
        data = await file.read()
        if len(data) > MAX_IMAGE_BYTES:
            raise HTTPException(status_code=400, detail="圖片太大，上限 10MB")
        # 圖片只喺記憶體處理，唔落盤、唔儲存
        image_b64 = base64.b64encode(data).decode()
        mime = file.content_type

    request_id = uuid.uuid4().hex[:8]
    start = time.time()
    checker = ScamChecker(LLMClient(get_settings()))
    result = checker.check(text.strip(), image_b64, mime)
    print(f"[api] id={request_id} risk={result.risk_level} took={time.time() - start:.2f}s")
    return result


@app.get("/")
def index():
    return FileResponse(INDEX_HTML)
