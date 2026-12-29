import os

os.environ["UKKEI_MOCK"] = "1"  # test 用 mock，唔燒 token

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["mock_mode"] is True


def test_scam_check_text():
    resp = client.post("/api/scam-check", data={"text": "請點擊連結輸入密碼"})
    assert resp.status_code == 200
    assert resp.json()["risk_level"] == "high"


def test_scam_check_empty():
    resp = client.post("/api/scam-check", data={"text": ""})
    assert resp.status_code == 400


def test_scam_check_bad_image_type():
    resp = client.post(
        "/api/scam-check",
        files={"file": ("note.txt", b"hello", "text/plain")},
    )
    assert resp.status_code == 400


def test_scam_check_image_upload():
    # 一張最細嘅 1x1 PNG
    png = bytes.fromhex(
        "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489"
        "0000000d49444154789c6360000002000100ffff03000006000557bfabd40000000049454e44ae426082"
    )
    resp = client.post(
        "/api/scam-check",
        files={"file": ("shot.png", png, "image/png")},
    )
    assert resp.status_code == 200
    assert resp.json()["risk_level"] in {"low", "medium", "high", "unknown"}


def test_index_page():
    resp = client.get("/")
    assert resp.status_code == 200
    assert "text/html" in resp.headers["content-type"]
