import os
os.environ["UKKEI_MOCK"] = "1"
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_life_chat_extracts_memory():
    r = client.post("/internal/life/chat", json={"message": "今天和女朋友去了西贡吃海鲜，好开心"})
    assert r.status_code == 200
    body = r.json()
    assert body["reply"]
    assert body["memory"]["should_save"] is True
    assert body["memory"]["place"] == "西贡"
    assert "女朋友" in body["memory"]["people"]


def test_life_recall():
    r = client.post("/internal/life/recall", json={
        "question": "西贡",
        "memories": [{"title": "西贡海鲜", "summary": "去了西贡吃海鲜"}, {"title": "加班", "summary": "公司加班"}]})
    assert r.status_code == 200
    assert len(r.json()["hits"]) == 1
