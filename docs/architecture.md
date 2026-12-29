# Ukkei AI 架构（壳阶段）

版本：2026-12-29（LIN 拍板）

## 三层

```
React 前端 (5173)        老人大字页 + 子女端
        │ /api/** 只认 Java
        ▼
Java 业务层 Spring Boot (8080)   登录/JWT、家庭关系、会员、支付、提醒、通知、权限、审计、限流
        │ 内部 REST
        ▼
Python AI 大脑 FastAPI (8000)    防骗判断、信件解释、prompt、RAG、Agent、结构化校验、eval
        │
        ▼
LLM API（LongCat，OpenAI 兼容）+ 向量库（后期）
```

反向调用（后期）：Python Agent 通过 MCP 或内部 API 调 Java 工具接口，Java 负责鉴权与幂等。
壳阶段 Java 先提供 REST 版工具接口（`/internal/tools/**`），MCP 封装后置。

## 职责边界

- Java 不做 prompt、RAG、模型调用；不引入 Spring AI。
- Python 不做登录、家庭关系、会员、支付；不直面公网（本地开发除外）。
- React 不保存业务规则，只做展示与表单校验；权限判断全在 Java。

## 壳阶段技术栈（固定）

| 层 | 选型 |
|---|---|
| Java | Java 17 target，Spring Boot 3.3.5，Maven；Web / Security / Data JPA / Validation / Actuator |
| 鉴权 | jjwt 0.12.6 + BCrypt |
| 库 | H2 内存（dev）；MySQL profile（prod）预留 |
| Python | FastAPI + uvicorn，Python 3.11+，不引入 LangChain |
| 前端 | React 18 + Vite 5 + axios + react-router-dom |
| 端口 | 5173 / 8080 / 8000 |

## 明确不做（防范围膨胀）

- 不做真实支付（FPS / Alipay / Stripe 只留 memberships 表与方案文档）
- 不做 Kafka、K8s、微服务拆分（Java 壳是单体，内部按包分层）
- 不做 RAG 入库与向量检索
- 不做 Agent 多轮对话与 MCP 正式封装
- 不做推送通知通道（告警先落库 + 前端列表）
- 不迁移旧 Java 项目的聊天、角色提示词、RAG 代码