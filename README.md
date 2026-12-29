# Ukkei AI

AI family assistant for parents — scam screenshot checks, plain-language letter explanations, reminders, and alerts to their children.

「Ukkei」係廣東話「屋企」嘅拼音。賣俾年輕人，用嘅係爸媽。

ai-agent, rag, fastapi, llm, multimodal, hong-kong, eldercare, scam-detection

## 而家做到咩 (v0.1)

- 上傳可疑截圖 / 貼訊息文字 → AI 判斷風險等級（high / medium / low / unknown）
- 回傳大白話解釋 + 應該點做，網頁大字顯示
- 模型輸出用 Pydantic 校驗，格式唔啱自動重試，判斷唔到就回 unknown，唔會亂講「絕對安全」
- 圖片只喺記憶體處理，唔落盤、唔儲存
- 無 API key 時自動 mock mode，本地開發唔使燒 token

## 點行

需要 Python 3.11+，同一個 LongCat API key 放喺環境變量 `LONG_CAT_KEY_20261228`。

Windows (PowerShell):

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
$env:LONG_CAT_KEY_20261228 = "your-key"   # 已經 set 咗就跳過
uvicorn app.main:app --reload --port 8000
```

Linux / macOS:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export LONG_CAT_KEY_20261228="your-key"   # 已經 set 咗就跳過
uvicorn app.main:app --reload --port 8000
```

開 http://127.0.0.1:8000 就用到。API 文件喺 http://127.0.0.1:8000/docs 。

想唔用真模型試下：set `UKKEI_MOCK=1` 再開 server。

## API

```bash
# 文字版
curl -X POST http://127.0.0.1:8000/api/scam-check \
  -F "text=【銀行通知】請點擊連結輸入密碼解凍戶口"

# 截圖版
curl -X POST http://127.0.0.1:8000/api/scam-check \
  -F "file=@screenshot.jpg"
```

回傳：

```json
{
  "risk_level": "high",
  "summary": "呢個係冒充銀行嘅釣魚訊息，唔好點連結",
  "reasons": ["要求輸入密碼", "連結唔係銀行官方域名"],
  "recommended_actions": ["唔好回覆", "打銀行官方電話確認"],
  "should_alert_child": true,
  "extracted_text": "..."
}
```

## Test / Eval

```bash
cd backend
pip install -r requirements-dev.txt
cd ..
python -m pytest tests/ -v     # unit test（mock mode）
python eval/run_eval.py        # 要先開 server；跑 10 個案例計命中率（mock mode 只驗證流程，真命中率要用真 key 跑）
```

## 三層殼（v0.2）

React 前端 (5173) → Java 業務層 (8080) → Python AI (8000)

規格見 `docs/architecture.md`，接口契約見 `docs/api-contract.md`。

### 啟動順序（一定要按這個順序）

1. Python（先起，Java 的 `/api/health` 要探它）

```powershell
cd backend
.venv\Scripts\activate
$env:UKKEI_MOCK = "1"          # 冇 key 就用 mock
uvicorn app.main:app --reload --port 8000
```

2. Java

```powershell
cd java-service
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
mvn spring-boot:run
```

第一次跑要先裝依賴：`mvn -DskipTests package`。

3. React

```powershell
cd frontend-react
npm install
npm run dev
```

開 http://localhost:5173 ，默認去老人頁 `/parent`；子女端 `/child`，登入 `/login`。

### 環境變量

只用環境變量，不寫死。清單見 `.env.example`：

| 變量 | 用在哪 | 說明 |
|---|---|---|
| `LONG_CAT_KEY_20261228` | Python | LongCat key，缺失自動 mock |
| `UKKEI_MOCK` | Python | `1` 強制 mock |
| `UKKEI_AI_BASE_URL` | Java | 默認 `http://localhost:8000` |
| `UKKEI_JWT_SECRET` | Java | 至少 32 bytes，禁止提交 |
| `UKKEI_INTERNAL_KEY` | Java | `/internal/**` 共享密鑰 |
| `UKKEI_DB_*` | Java | prod profile 才用 |

### 端口

| 服務 | 端口 |
|---|---|
| React（Vite） | 5173 |
| Java（Spring Boot） | 8080 |
| Python（uvicorn） | 8000 |

### 常見坑

- **Python 一定要在 `backend/` 目錄啟動**，`app.main` 才 import 得到。
- **不要雙擊 `frontend/index.html`**，那是舊的原生大字頁；新界面走 `npm run dev`。
- 前端 `/api` 由 Vite 代理到 `localhost:8080`，前端代碼裡不應出現 `localhost:8000`。
- Java 首次啟動要下載依賴，慢是正常的；`JAVA_HOME` 要指向 JDK 17+（本機是 21）。
- H2 是內存庫，重啟數據就沒了，這是殼階段的預期行為。
- 高風險要觸發告警，文字裡要有 mock 關鍵字（例如「密碼」「驗證碼」「轉帳」）。

## 結構

```text
backend/app/
  main.py            FastAPI 入口 + 中間件 + 全局異常處理
  config.py          環境變量
  deps.py            Depends 依賴注入（settings / checker）
  schemas.py         Pydantic DTO
  prompts.py         system prompt
  routers/
    health.py        /health
    scam.py          /api/scam-check
  services/
    llm_client.py    封裝 LLM 調用（換模型改呢度）
    scam_checker.py  解析 + 校驗 + 重試
frontend/index.html  大字版網頁（原生 HTML）
eval/                測試案例 + 命中率 script
tests/               pytest
```

## Roadmap

- [x] v0.1 防騙截圖判斷（多模態 LLM + structured output）
- [ ] RAG：防騙案例庫 / 政府銀行指引，判斷帶依據
- [ ] 睇信：銀行 / 政府 / 醫院信件翻譯成人話
- [ ] Agent tools：設提醒、通知子女
- [ ] Java Spring Boot 家庭帳戶 + 通知服務（Kafka 冪等）
- [ ] 家庭會員 + 付款（Stripe 先行，FPS / AlipayHK 後補）

## 注意

Demo 階段請用假截圖測試。真實信件涉及個人資料，正式版會加脫敏同用戶同意流程先上線。
