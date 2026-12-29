"""跑 eval cases，計命中率。用法：先開 server，再 python eval/run_eval.py"""
import json
import urllib.request
import uuid
from pathlib import Path

API = "http://127.0.0.1:8000/api/scam-check"


def post_text(text: str) -> dict:
    # 手砌 multipart，唔使加 requests dependency
    boundary = uuid.uuid4().hex
    body = (
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"text\"\r\n\r\n{text}\r\n--{boundary}--\r\n"
    ).encode()
    req = urllib.request.Request(API, data=body, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read())


def main():
    cases = [json.loads(line) for line in Path(__file__).with_name("cases.jsonl").read_text(encoding="utf-8").splitlines() if line.strip()]
    passed = 0
    for case in cases:
        result = post_text(case["text"])
        ok = result["risk_level"] == case["expected"]
        passed += ok
        print(f"{'PASS' if ok else 'FAIL'} expected={case['expected']} got={result['risk_level']} | {case['text'][:30]}")
    print(f"\n{passed}/{len(cases)} passed")


if __name__ == "__main__":
    main()
