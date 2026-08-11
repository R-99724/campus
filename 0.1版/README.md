# 校园智能体 0.1 版团队复现包

本目录用于团队成员快速复现当前已经跑通的 0.1 版流程，目标不是做完整产品，而是先把最核心、最难的链路固定下来：

```text
环境启动 -> GitHub 协作 -> 学习通登录 -> 查询课程/作业 -> 解析附件 -> 外部 AI API 生成答案草稿 -> 人工确认 -> 提交
```

## 当前结论

0.1 版的方向可行。前面已经验证过：

- 后端可以用 conda 环境启动。
- 前端页面可以访问后端。
- 学习通登录接口可以请求。
- GitHub `dev` 分支可以上传文档。
- 核心作业链路已经用真实测试场景跑通过。

下一步重点不是继续堆功能，而是让另外两名成员也能按文档复现，并把成功流程沉淀成稳定代码。

## 推荐目录

```text
0.1版/
├── README.md
├── .env.example
├── start-backend.ps1
├── start-frontend.ps1
├── TEST_FLOW.md
├── GITHUB_FLOW.md
└── SAFETY.md
```

## 环境准备

推荐使用 conda，避免污染 base 环境。

```powershell
conda create -n campus-site python=3.11 -y
conda activate campus-site
cd campus-backend
pip install fastapi uvicorn python-multipart httpx beautifulsoup4 pycryptodome pydantic-settings structlog fake-useragent python-dotenv python-docx PyPDF2 mammoth openai dashscope
```

如果要安装完整依赖，可以使用：

```powershell
pip install -r requirements.txt
```

注意：完整依赖里包含 `torch`、`transformers` 等大包，0.1 版暂时不需要本地模型，优先使用外部 API。

## 配置方式

复制模板：

```powershell
cd campus-backend
copy ..\0.1版\.env.example .env
```

然后填写外部 AI API Key。

不要提交真实的：

- 学习通账号
- 密码
- 短信验证码
- Cookie
- Token
- 外部 API Key

## 启动后端

```powershell
cd 0.1版
.\start-backend.ps1
```

后端地址：

```text
http://127.0.0.1:8000
```

健康检查：

```text
http://127.0.0.1:8000/health
```

接口文档：

```text
http://127.0.0.1:8000/docs
```

## 启动前端

0.1 版优先保证可用性。若正式 React/Vite 前端依赖暂时未装好，可以先使用本地临时页面。

```powershell
cd 0.1版
.\start-frontend.ps1
```

页面地址：

```text
http://127.0.0.1:5173
```

## 0.1 版验收标准

必须完成：

- 三人都能拉代码并启动服务。
- 后端 `/health` 返回 200。
- 页面能正常连接后端。
- 授权测试账号能登录学习通。
- 能查到课程列表。
- 能查到至少一个作业。
- 能读取作业详情和附件信息。
- 外部 AI API 能生成答案草稿。
- 页面必须先展示草稿，默认不能静默提交。
- 真正提交前必须人工确认。

## 三人分工建议

| 成员 | 角色 | 当前优先任务 |
| --- | --- | --- |
| 成员 A | 后端、环境、部署、GitHub 协作 | 固定 conda 环境、启动脚本、CORS、日志、提交规范 |
| 成员 B | 学习通自动化 | 登录、课程、作业、附件、提交闭环稳定性 |
| 成员 C | AI、知识库、媒体工具 | 外部 API 答案草稿、Prompt、后续生图/生视频接入 |

## 后续阶段

0.1 版完成后再做：

1. 生图、生视频工具接入。
2. 题库知识库检索。
3. 本地 Qwen/Kimi/GLM 模型部署。

本地模型放到后面，因为它依赖 GPU、显存、并发和服务器成本，不能影响 0.1 版核心闭环。
