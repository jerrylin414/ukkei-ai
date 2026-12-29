# 接口契约（壳阶段）

## 统一约定

- 前端接口前缀 `/api`，全部经 Java；除登录、注册、`/api/ai/scam-check` 游客模式外，都要 `Authorization: Bearer <JWT>`。
- 统一响应包：

```json
{ "code": 0, "message": "ok", "data": {}, "traceId": "a1b2c3d4" }
```

`code` 非 0 为业务错误。错误码：40000 参数、40100 未登录、40300 无权限、40400 不存在、40900 冲突、50100 未实现、50300 下游不可用、50000 未知。

- 每个请求生成或透传 `X-Request-Id`；Java 调 Python 时带上，日志全链路可查。
- 时间一律 ISO 8601 带时区（`Asia/Hong_Kong`）。
- `/internal/**` 需要 `X-Internal-Key`（环境变量 `UKKEI_INTERNAL_KEY`，壳阶段共享密钥）。

## Java 对前端

| 方法 | 路径 | 说明 |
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
| DELETE | `/api/reminders/{id}` | 删除提醒 |
| GET | `/api/alerts?familyId=` | → `[{id,type,summary,riskLevel,createdAt,read}]` |
| PATCH | `/api/alerts/{id}/read` | 标记已读 |
| POST | `/api/ai/scam-check` | multipart：`file?` + `text?` + `familyId?`；结果原样放 `data`；高风险且 `should_alert_child=true` 时落 alert |
| POST | `/api/ai/letter-explain` | multipart：`file`；壳阶段返回 501 |
| GET | `/api/health` | → `{status, aiService: up\|down\|mock}` |

## Python 内部接口

已有（保持不变）：

| 方法 | 路径 | 返回 |
|---|---|---|
| GET | `/health` | `{status, mock_mode, model}` |
| POST | `/api/scam-check` | multipart `file/text` → `ScamCheckResult` |

新增桩：

| 方法 | 路径 | 返回 |
|---|---|---|
| POST | `/internal/letter-explain` | multipart `file` → `{mock, summary, key_points, deadline, action_required, risk_level}` |

后期（不在壳阶段）：`/internal/agent/chat`、MCP server 工具。

## Java 工具接口（供 Python Agent 后期调用）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/internal/tools/create-reminder` | `{familyId,memberId,title,remindAt,idempotencyKey}` |
| POST | `/internal/tools/notify-child` | `{familyId,summary,riskLevel,idempotencyKey}` |

幂等键去重；校验 `familyId` 归属；壳阶段 `idempotencyKey` 落在内存，上 MySQL 后换唯一索引。