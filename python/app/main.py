import logging
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from app.routers import health, internal, scam

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)

app = FastAPI(title="Ukkei AI")

# dev 階段先全開 CORS，上線再收窄
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(health.router)
app.include_router(scam.router)
app.include_router(internal.router)

INDEX_HTML = Path(__file__).resolve().parents[1] / "frontend" / "index.html"


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logging.getLogger(__name__).exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "伺服器發生錯誤，請稍後再試"})


@app.get("/")
def index():
    return FileResponse(INDEX_HTML)