# 英语学习系统（Web 毕业设计）

面向专升本 / 四六级 / 考研 / 雅思 / 托福备考的一站式英语学习 Web 应用：词汇背诵、词汇量自测、例句与阅读精练、错题回顾、学习数据统计，以及基于 RAG 的 AI 答疑与系统评测。

## 一、功能模块

| 模块 | 说明 |
|------|------|
| 首页 | 学习概览、连续打卡、今日进度与功能入口 |
| 背单词 | 五套词书（专升本 / 四六级 / 考研 / 雅思 / 托福）翻卡学习，认读优先，支持发音 |
| 测词汇量 | 五档难度各抽 10 词，按档加权估算词汇量，给出等级、建议与推荐词书；认识的词回写学习记录 |
| 记句子 | 真题例句、写作句型、日常表达，配中文翻译与语法要点，可标记掌握 |
| 阅读理解 | 精读文章 + 题目解析，提交后判分，错题自动入错题本 |
| 错题本 | 汇总阅读与练习错题，可标记掌握或删除 |
| 学习数据 | 打卡记录、连续天数、词汇 / 句子 / 阅读完成情况图表 |
| 考试攻略 | 五类考试对比与备考建议 |
| AI 答疑 | 单词、语法、翻译、作文随问随答；支持联网问答与知识库问答，SSE 流式输出，带来源引用；历史会话可切换、删除 |
| 评测中心 | 用内置测试题跑一遍 RAG 链路，统计通过率与答案相关度，逐题查看结果 |
| 设置 | 模型接入（DeepSeek / Ollama）、联网搜索服务商与 Key、检索参数、外观主题与明暗模式 |

## 二、技术栈

### 前端（`english-learning-web/`）
- React 19 + TypeScript + Vite 8
- Tailwind CSS v4 + shadcn/ui（Radix 原语）
- 路由：react-router-dom 7（路由级懒加载）
- 图表：recharts；Markdown：react-markdown + remark-gfm
- 提示：sonner；错误边界：react-error-boundary
- 图标：lucide-react

### 后端（`D:\netqa\backend`，FastAPI）
- FastAPI + Uvicorn，SQLite 本地存储
- RAG 链路：FAISS 向量检索 + BM25 关键词混合检索（权重 α=0.7）+ bge-reranker 重排序
- 生成：DeepSeek API（OpenAI 兼容 SDK）或本地 Ollama；SSE 流式返回
- 联网搜索：Serper（Google 结果）/ 博查（Bocha），未配置 Key 或失败时自动降级为普通对话
- 嵌入模型：BAAI/bge-large-zh-v1.5；重排模型：BAAI/bge-reranker-large

## 三、目录结构

```
英语学习系统/
├── start-all.bat / start-all.ps1      # 一键启动（后端 + 前端）
├── start-backend.ps1                  # 仅启动后端
├── start-frontend.ps1                 # 仅启动前端
└── english-learning-web/              # 前端工程
    ├── src/
    │   ├── app.tsx                    # 路由配置（懒加载）
    │   ├── index.tsx                  # 入口：Provider 层级 + 主题初始化
    │   ├── components/                # 布局与基础组件（含 ui/ 内置组件）
    │   ├── pages/                     # 各业务页面（每页面一个目录）
    │   ├── store/                     # 学习状态 Context 与持久化同步
    │   ├── lib/                       # 客户端封装、主题、测试逻辑、工具函数
    │   └── data/                      # 词库、例句、阅读等静态数据
    └── package.json

D:\netqa\backend\                      # 后端工程（独立目录）
├── app/
│   ├── main.py                        # FastAPI 入口与路由注册
│   ├── config.py                       # 配置：.env < settings.json 覆盖层
│   ├── models/                        # SQLite 表结构、连接、Pydantic 模型
│   ├── routers/                       # chat / kb / retrieve / eval / config / study
│   └── services/                       # RAG 流水线、检索、重排、LLM 客户端、搜索
├── data/
│   ├── netqa.db                       # SQLite 数据库
│   ├── settings.json                 # 设置页保存的可持久化配置（不含 Key 明文回传）
│   ├── english-corpus.json            # 例句与阅读语料源
│   └── samples/                        # 入库的 Markdown 语料
├── rebuild_english_kb.py               # 清空旧语料并重新入库英语语料
├── verify_kb.py                       # 校验知识库分块与残留
├── requirements.txt / requirements-ml.txt
└── .env.example
```

## 四、快速启动

### 方式一：一键脚本（Windows）
双击项目根目录的 `start-all.bat`，或在 PowerShell 中运行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start-all.ps1
```

脚本会先后台启动后端（等待健康检查通过），再启动前端开发服务器。

- 后端：http://127.0.0.1:8000
- 前端：http://localhost:32100

### 方式二：手动分别启动

后端（在 `D:\netqa\backend`，使用 venv）：

```powershell
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

前端（在 `english-learning-web`）：

```powershell
npm install
npm run dev -- --port 32100 --strictPort
```

## 五、后端配置

复制 `backend/.env.example` 为 `backend/.env`，按需填写；设置页保存的配置会写入 `data/settings.json`，优先级高于环境变量。

| 配置项 | 说明 |
|--------|------|
| `MODEL_MODE` | `api`（DeepSeek）或 `local`（Ollama） |
| `DEEPSEEK_API_KEY` | DeepSeek 平台获取的 Key；设置页只回传“是否已配置”，不下发明文 |
| `DEEPSEEK_BASE_URL` / `DEEPSEEK_MODEL` | 接口地址与模型名，默认 `deepseek-chat` |
| `OLLAMA_BASE_URL` / `OLLAMA_MODEL` | 本地 Ollama 地址与模型名 |
| `SEARCH_PROVIDER` | `serper` 或 `bocha` |
| `SEARCH_API_KEY` | 联网搜索 Key；Serper 免费额度见 https://serper.dev |
| `TOP_K` / `ALPHA` / `USE_RERANK` / `CHUNK_SIZE` / `CHUNK_OVERLAP` | 检索与切分参数 |

> 首次运行会自动下载嵌入与重排模型，可能较慢；国内可在 `.env` 配置 `HF_ENDPOINT=https://hf-mirror.com` 加速。

## 六、主要接口

前缀：`http://127.0.0.1:8000/api/v1`

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/chat` | 问答（SSE 流式）；body：`session_id`、`message`、`mode`（web/kb）、`web_search` |
| GET | `/sessions` | 历史会话列表 |
| POST | `/sessions` | 新建会话 |
| DELETE | `/sessions/{id}` | 删除会话及消息 |
| GET | `/sessions/{id}/messages` | 会话历史消息 |
| GET | `/config` | 读取脱敏后的配置 |
| PUT | `/config` | 保存配置（Key 留空表示不修改） |
| GET | `/study-state` | 读取后端保存的学习记录 |
| PUT | `/study-state` | 保存学习记录 |
| GET | `/eval/questions` | 评测题目列表 |
| POST | `/eval/run` | 运行评测，返回 `run_id` |
| GET | `/eval/results/{run_id}` | 评测指标与逐题结果 |
| GET | `/health` | 健康检查 |

## 七、知识库语料与入库

知识库语料位于 `backend/data/samples/`，当前包含：

- 英语语法与考点手册（名词冠词、时态、被动语态、非谓语、从句等）
- 英语例句与阅读精选（高频例句、写作句型、精读文章与解析）
- 英语词汇扩充与辨析（词根词缀、易混词、连接词、高频搭配、口语表达）

重新入库（在 `backend` 目录、venv 环境）：

```powershell
.venv\Scripts\python.exe rebuild_english_kb.py
.venv\Scripts\python.exe verify_kb.py
```

`rebuild_english_kb.py` 会清空旧语料与评测题后重新切分入库；后端启动时会自动重新播种内置评测题。`verify_kb.py` 用于核对分块数量与旧计算机语料残留（应为 0）。

## 八、数据持久化说明

- **学习记录**（已学 / 认识单词、掌握句子、错题、打卡记录）：以后端 SQLite 为主持久层，前端 localStorage 作为离线缓存兜底；后端不可达时不阻断本地学习，变更防抖后同步到后端。
- **答疑历史**：会话与消息落库在后端 SQLite，刷新页面后仍可从历史会话恢复。
- **外观主题与明暗模式**：保存在浏览器 localStorage。
- **词汇量自测历史**：保存在浏览器 localStorage（最近 5 次）。

## 九、构建与部署

前端生产构建：

```powershell
npm run build      # 产物输出到 dist/client
npm run typecheck  # TypeScript 类型检查
```

### 9.1 部署到 GitHub Pages（纯前端静态版）

本仓库前端为纯静态 SPA，可直接托管到 GitHub Pages；后端 FastAPI/SQLite 不随 Pages 部署。

- **线上可用**：背单词、词汇量测试、记句子、阅读理解、错题本、学习数据、考试攻略、首页（数据打包在前端，学习记录存访客浏览器本地）。
- **线上不可用**：AI 答疑、评测中心、设置页——这些需要连接后端；Pages 上后端不可达时会给出连接提示，本地启动后端后照常使用。

推送代码到 GitHub 后，`.github/workflows/deploy.yml` 会自动构建并发布：

1. 在 GitHub 新建一个空仓库（不要勾选初始化 README）。
2. 推送本前端工程代码到仓库 `main` 分支。
3. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
4. Actions 跑完后，页面地址为 `https://<用户名>.github.io/<仓库名>/`。

说明：

- 路由使用 HashRouter（URL 形如 `/#/words`），刷新子页面不会 404。
- 静态资源使用相对路径 `./assets/`，不依赖仓库名前缀。
- 将来若把后端部署到公网，构建时设置环境变量 `VITE_API_BASE=https://<公网后端地址>/api/v1`，前端即改连公网后端。

后端提供 `Dockerfile`，可按常规 FastAPI 方式容器化部署；部署时需保证前端可访问后端 `127.0.0.1:8000`（或改为可访问的后端地址），并在后端配置 DeepSeek / Ollama 与搜索 Key。

## 十、常见问题

- **前端提示无法连接后端**：确认后端 8000 端口已启动；查看 `backend/back-run.err` 排查启动报错。
- **联网问答没有搜索结果**：未配置搜索 Key 或搜索源不可用时，系统自动降级为普通对话，不影响基础问答。
- **首次知识库检索很慢**：嵌入 / 重排模型首次加载需要下载与初始化，属正常现象。
- **改后端代码后新逻辑不生效**：删除 `backend` 下的 `__pycache__` 后重启后端。
