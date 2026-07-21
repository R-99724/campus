# 校园智能体后端服务

Python FastAPI 后端服务，实现学习通自动化、AI问答、文档处理等功能。

## 技术栈

- **Web框架**: FastAPI 0.104+
- **HTTP客户端**: httpx (异步请求)
- **文档处理**: python-docx, PyPDF2, mammoth
- **AI模型**: 
  - 本地: transformers + torch (Qwen)
  - 在线: dashscope (通义千问API)
- **数据库**: PostgreSQL + SQLAlchemy
- **任务队列**: Celery + Redis
- **安全**: bcrypt, python-jose[cryptography]

## 安装依赖

```bash
cd campus-backend
pip install -r requirements.txt
```

## 环境变量配置

复制 `.env.example` 到 `.env` 并填写：

```bash
cp .env.example .env
```

## 启动服务

```bash
# 开发模式
python main.py

# 生产模式
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API文档

启动后访问：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 项目结构

```
campus-backend/
├── main.py                 # 应用入口
├── requirements.txt        # Python依赖
├── .env.example           # 环境变量模板
├── .env                   # 环境变量配置（不提交）
├── api/                   # API路由层
│   ├── __init__.py
│   ├── auth.py           # 用户认证接口
│   ├── xuexitong.py      # 学习通接口
│   ├── qwen.py           # AI问答接口
│   └── health.py         # 健康检查
├── core/                  # 核心配置
│   ├── __init__.py
│   ├── config.py         # 配置管理
│   ├── security.py       # 安全认证
│   └── database.py       # 数据库连接
├── services/              # 业务逻辑层
│   ├── __init__.py
│   ├── xuexitong_service.py   # 学习通自动化
│   ├── qwen_service.py        # AI服务
│   ├── document_service.py    # 文档处理
│   └── anti_detection.py      # 防风控
├── models/                # 数据模型
│   ├── __init__.py
│   ├── user.py
│   ├── assignment.py
│   └── schemas.py        # Pydantic模型
├── utils/                 # 工具函数
│   ├── __init__.py
│   ├── logger.py         # 日志工具
│   ├── file_utils.py     # 文件操作
│   └── validators.py     # 数据验证
├── downloads/             # 临时下载目录
└── uploads/               # 上传文件目录
```

## 核心功能模块

### 1. 学习通自动化 (`services/xuexitong_service.py`)
- 多种登录方式（手机号+验证码、学号+密码）
- 自动拉取未完成作业
- 下载作业附件（Word/PDF）
- 上传答案附件
- 提交作业

### 2. AI服务 (`services/qwen_service.py`)
- 支持本地Qwen模型（transformers）
- 支持在线DashScope API
- 文档内容分析
- 答案生成

### 3. 文档处理 (`services/document_service.py`)
- Word文档读取和生成
- PDF文档解析
- 文本提取和格式化

### 4. 防风控机制 (`services/anti_detection.py`)
- 随机User-Agent
- 请求频率限制
- 随机延时模拟
- Cookie管理

## 开发规范

- 所有API返回统一JSON格式
- 错误处理使用HTTPException
- 日志记录使用structlog
- 代码格式化使用black
- 类型提示使用Python 3.8+ typing

## 安全说明

- 用户密码仅临时使用，不持久化存储
- 所有敏感信息加密传输
- API需要JWT Token认证
- 请求限流防止滥用
