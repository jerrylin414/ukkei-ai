# Ukkei 日常

AI 生活记录 + 朋友小圈子：用聊天的方式记录生活，AI 帮你整理成回忆，只分享给最亲近的几个人。

「聊着聊着，生活就被记下来了。」

- 聊天即记录：随手说一句，AI 提取人物、地点、心情、标签，生成时间线卡片
- 个人记忆检索：问「上次去西贡是什么时候」，从自己的记录里找答案
- 亲密小圈子：情侣、死党、家人各一个圈子，默认私密，逐条选择分享
- 月度回忆册：自动生成周记、月记，年底可做实体相册（规划中）

原「屋企人 AI 管家」的防骗/信件模块保留在代码中（`/parent`、`/api/ai/scam-check`），作为安全能力复用；产品主线已切换为年轻人生活记录。

## 目錄

```text
springboot/   Java 業務層（Spring Boot 8080，MyBatis-Plus）
python/       AI 大腦（FastAPI 8000）
react/        前端（React + Vite 5173）
README.md
```

## 架構（三層，v0.2）

```
React (5173)          生活记录 + 小圈子 + 世界广场
      │ /api/** 只認 Java
      ▼
Java Spring Boot (8080)   登錄/JWT、家庭關係、會員、支付、提醒、通知、權限、審計、限流
      │ 內部 REST
      ▼
Python FastAPI (8000)     防騙判斷、信件解釋、prompt、RAG、Agent、結構化校驗、eval
      │
      ▼
LLM API（LongCat，OpenAI 兼容）+ 向量庫（後期）
```

反向調用（後期）：Python Agent 通過 MCP 或內部 API 調 Java 工具接口，Java 負責鑒權與冪等。
殼階段 Java 先提供 REST 版工具接口（`/internal/tools/**`），MCP 封裝後置。

職責邊界：

- Java 不做 prompt、RAG、模型調用；不引入 Spring AI。
- Python 不做登錄、家庭關係、會員、支付；不直面公網（本地開發除外）。
- React 不保存業務規則，只做展示與表單校驗；權限判斷全在 Java。

技術棧：Java 17 target / Spring Boot 3.3.5 / MyBatis-Plus 3.5.9 / jjwt 0.12.6 / BCrypt / MySQL（dev/uat/prd，库名统一 ukkei）；FastAPI + uvicorn，不引入 LangChain；React 18 + Vite 5 + axios + react-router-dom。

殼階段明確不做：真實支付、Kafka / K8s / 微服務拆分、RAG 入庫、Agent 多輪對話與 MCP 正式封裝、推送通道。

## 啟動（順序唔可以變）

1. Python（先起，Java 的 `/api/health` 要探它）

```powershell
cd python
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
$env:UKKEI_MOCK = "1"          # 冇 key 就用 mock
uvicorn app.main:app --reload --port 8000
```

Linux / macOS 把 `.venv\Scripts\activate` 換成 `source .venv/bin/activate`。

2. Java

```powershell
cd springboot
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
mvn spring-boot:run
```

第一次跑要先裝依賴：`mvn -DskipTests package`。

3. React

```powershell
cd react
npm install
npm run dev
```

開 http://localhost:5173 ，默認去老人頁 `/parent`；子女端 `/child`，登入 `/login`。

## 環境變量

只用環境變量，不寫死。各服務清單見 `python/.env.example`、`springboot/.env.example`。

| 變量 | 用在哪 | 說明 |
|---|---|---|
| `LONG_CAT_KEY_20261228` | Python | LongCat key，缺失自動 mock |
| `UKKEI_MOCK` | Python | `1` 強制 mock |
| `UKKEI_AI_BASE_URL` | Java | 默認 `http://localhost:8000` |
| `UKKEI_JWT_SECRET` | Java | 至少 32 bytes，禁止提交 |
| `UKKEI_INTERNAL_KEY` | Java | `/internal/**` 共享密鑰 |
| `UKKEI_DB_*` | Java | uat/prd profile 用 |
| `SPRING_PROFILES_ACTIVE` | Java | dev（默认）/ uat / prd |

## 接口契約

統一約定：

- 前端接口前綴 `/api`，全部經 Java；除登錄、註冊、`/api/ai/scam-check` 遊客模式外，都要 `Authorization: Bearer <JWT>`。
- 統一響應包 `{ "code": 0, "message": "ok", "data": {}, "traceId": "a1b2c3d4" }`，`code` 非 0 為業務錯誤。錯誤碼：40000 參數、40100 未登錄、40300 無權限、40400 不存在、40900 衝突、50100 未實現、50300 下游不可用、50000 未知。
- 每個請求生成或透傳 `X-Request-Id`；Java 調 Python 時帶上，日誌全鏈路可查。
- 時間一律 ISO 8601 帶時區（`Asia/Hong_Kong`）。
- `/internal/**` 需要 `X-Internal-Key`（`UKKEI_INTERNAL_KEY`，殼階段共享密鑰）。

Java 對前端：

| 方法 | 路徑 | 說明 |
|---|---|---|
| POST | `/api/auth/register` | `{email,password,displayName}` → `{token,user}` |
| POST | `/api/auth/login` | `{email,password}` → `{token,user}` |
| GET | `/api/auth/me` | → `{id,email,displayName,role}` |
| POST | `/api/families` | `{name}` → `{id,name,members}` |
| GET | `/api/families/mine` | → `[{id,name,members}]` |
| POST | `/api/families/{id}/members` | `{displayName,relation,role}` → member |
| POST | `/api/reminders` | `{familyId,memberId,title,remindAt,repeatRule}` |
| GET | `/api/reminders?familyId=` | → `[reminder]` |
| PATCH | `/api/reminders/{id}` | `{status}`：DONE / SNOOZED / CANCELLED |
| DELETE | `/api/reminders/{id}` | 刪除提醒 |
| GET | `/api/alerts?familyId=` | → `[{id,type,summary,riskLevel,createdAt,read}]` |
| PATCH | `/api/alerts/{id}/read` | 標記已讀 |
| POST | `/api/ai/scam-check` | multipart：`file?` + `text?` + `familyId?`；結果原樣放 `data`；高風險且 `should_alert_child=true` 時落 alert |
| POST | `/api/ai/letter-explain` | multipart：`file`；殼階段返回 501 |
| GET | `/api/health` | → `{status, aiService: up\|down\|mock}` |

Python 內部接口：

| 方法 | 路徑 | 返回 |
|---|---|---|
| GET | `/health` | `{status, mock_mode, model}` |
| POST | `/api/scam-check` | multipart `file/text` → `ScamCheckResult` |
| POST | `/internal/letter-explain` | multipart `file` → `{mock, summary, key_points, deadline, action_required, risk_level}` |

Java 工具接口（供 Python Agent 後期調用，需 `X-Internal-Key`）：

| 方法 | 路徑 | 說明 |
|---|---|---|
| POST | `/internal/tools/create-reminder` | `{familyId,memberId,title,remindAt,idempotencyKey}` |
| POST | `/internal/tools/notify-child` | `{familyId,summary,riskLevel,idempotencyKey}` |

冪等鍵去重；校驗 `familyId` 歸屬；殼階段 `idempotencyKey` 落內存，上 MySQL 後換唯一索引。

## 持久層

- MyBatis-Plus 3.5.9，實體 `@TableName` / `@TableId(AUTO)`，`createdAt` 由 `MetaObjectHandler` 自動填。
- Mapper 全部 `extends BaseMapper<T>`，包 `com.ukkei.mapper`，由 `MyBatisPlusConfig` 的 `@MapperScan` 掃描。
- 建表走 `springboot/src/main/resources/db/schema.sql`，`spring.sql.init.mode=always`；H2 內存庫重啟即清空，這是殼階段預期行為。

## Test / Eval

Java：

```powershell
cd springboot
mvn test
```

Python（在倉庫根跑，`UKKEI_MOCK=1`）：

```powershell
python\.venv\Scripts\python.exe -m pytest python/tests -q
python\eval\run_eval.py        # 要先開 server；mock mode 只驗證流程
```

React：

```powershell
cd react
npm run build
```

## 常見坑

- **Python 一定要在 `python/` 目錄啟動**，`app.main` 才 import 得到。
- **不要雙擊 `python/frontend/index.html`**，那是舊的原生大字頁；新界面走 `npm run dev`。
- 前端 `/api` 由 Vite 代理到 `localhost:8080`，前端代碼裡不應出現 `localhost:8000`。
- Java 首次啟動要下載依賴，慢是正常的；`JAVA_HOME` 要指向 JDK 17+（本機是 21）。
- 高風險要觸發告警，文字裡要有 mock 關鍵字（例如「密碼」「驗證碼」「轉帳」）。

## 結構

```text
springboot/src/main/java/com/ukkei/
  common/        統一響應、異常、traceId
  config/        Security、內部密鑰、RestClient、MyBatis-Plus
  security/      JWT
  domain/        實體 + 枚舉
  mapper/        MyBatis-Plus BaseMapper
  dto/           請求/響應 DTO
  service/       業務邏輯
  client/        調 Python
  controller/    REST 入口
springboot/src/main/resources/
  application.yml
  db/schema.sql

python/app/
  main.py            FastAPI 入口 + 中間件 + 全局異常處理
  config.py          環境變量
  deps.py            Depends 依賴注入
  schemas.py         Pydantic DTO
  prompts.py         system prompt
  routers/           health / scam / internal
  services/          llm_client、scam_checker
python/frontend/index.html  大字版網頁（原生 HTML）
python/eval/                測試案例 + 命中率 script
python/tests/               pytest

react/src/
  api/client.js
  pages/         ParentHome / ChildHome / Login
  components/    ResultCard / ReminderList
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


## 工程规范

- 分层：Controller 只收参数，Service 写业务，Mapper 只管数据库；DTO 与实体分离
- 错误码：`ErrorCode` 枚举统一管理，前三位对齐 HTTP 状态（429 限流、503 AI 不可用）
- 全局异常：`GlobalExceptionHandler` 统一返回，参数校验失败返回具体字段
- 日志：每请求 traceId + 访问日志（方法/路径/状态/耗时），不记录请求体
- 事务：写操作加 `@Transactional`；幂等靠数据库唯一索引
- 前端：所有接口错误走全局 toast，不静默失败；演示数据必须标注
- 配置：`application.yml` 选 profile，dev/uat/prd 分文件，密钥只走环境变量
