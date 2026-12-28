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
