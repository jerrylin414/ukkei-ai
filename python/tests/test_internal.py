import os

os.environ["UKKEI_MOCK"] = "1"

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_letter_explain_stub():
    png = bytes.fromhex(
        "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489"
        "0000000d49444154789c6360000002000100ffff03000006000557bfabd40000000049454e44ae426082"
    )
    resp = client.post("/internal/letter-explain", files={"file": ("letter.png", png, "image/png")})
    assert resp.status_code == 200
    body = resp.json()
    assert body["mock"] is True
    assert body["action_required"] is True
    assert body["risk_level"] in {"low", "medium", "high", "unknown"}