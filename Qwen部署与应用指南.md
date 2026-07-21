# Qwen 模型部署与应用指南

## 目录
- [项目概述](#项目概述)
- [环境准备](#环境准备)
- [基础部署](#基础部署)
- [问答应用](#问答应用)
- [知识库检索](#知识库检索)
- [题库生图](#题库生图)
- [与校园智能体集成](#与校园智能体集成)

---

## 项目概述

Qwen（通义千问）是阿里云开源的大语言模型系列，包含以下版本：

- **Qwen（原版）**: 1.8B、7B、14B、72B 多种规模
- **Qwen3**: 最新版本，支持思考模式和非思考模式切换
- **支持能力**: 多轮对话、工具调用、代码生成、长文本理解（最高32K）

### 本地文件结构
```
/Users/WebChannel/Desktop/campus/qwen/
├── Qwen/              # Qwen 原版（已停止主要更新）
│   ├── cli_demo.py    # 命令行交互示例
│   ├── web_demo.py    # Web UI示例
│   ├── openai_api.py  # OpenAI格式API服务
│   ├── finetune.py    # 微调脚本
│   └── recipes/       # 应用示例
│       └── applications/
│           └── retrieval/  # RAG知识库示例
└── Qwen3/             # Qwen3 最新版本（推荐）
    ├── examples/
    │   └── demo/
    │       ├── cli_demo.py
    │       └── web_demo.py
    └── docs/          # 完整文档
```

---

## 环境准备

### 系统要求
- Python 3.8+
- PyTorch 2.0+
- transformers 4.32+（Qwen3 需要 4.51.0+）
- CUDA 11.4+（GPU用户）

### 安装依赖

```bash
# 进入 Qwen 目录
cd /Users/WebChannel/Desktop/campus/qwen/Qwen

# 安装基础依赖
pip install -r requirements.txt

# 可选：安装 flash-attention（提升性能，降低显存）
pip install flash-attn --no-build-isolation

# Web Demo 依赖
pip install -r requirements_web_demo.txt

# API 服务依赖
pip install fastapi uvicorn "openai<1.0" pydantic sse_starlette
```

---

## 基础部署

### 方式1：Python 代码调用（推荐）

#### Qwen-7B-Chat 对话示例
```python
from transformers import AutoModelForCausalLM, AutoTokenizer

# 加载模型
tokenizer = AutoTokenizer.from_pretrained(
    "Qwen/Qwen-7B-Chat", 
    trust_remote_code=True
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen-7B-Chat",
    device_map="auto",
    trust_remote_code=True
).eval()

# 简单问答
response, history = model.chat(tokenizer, "你好，请介绍一下通义千问", history=None)
print(response)

# 多轮对话
response, history = model.chat(tokenizer, "它有哪些特点？", history=history)
print(response)
```

#### Qwen3（最新版）
```python
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "Qwen/Qwen3-8B"

tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype="auto",
    device_map="auto"
)

# 准备输入
messages = [{"role": "user", "content": "介绍一下大语言模型"}]
text = tokenizer.apply_chat_template(
    messages,
    tokenize=False,
    add_generation_prompt=True
)
model_inputs = tokenizer([text], return_tensors="pt").to(model.device)

# 生成回复
generated_ids = model.generate(**model_inputs, max_new_tokens=512)
output_ids = generated_ids[0][len(model_inputs.input_ids[0]):]
response = tokenizer.decode(output_ids, skip_special_tokens=True)
print(response)
```

### 方式2：命令行交互（CLI Demo）

```bash
cd /Users/WebChannel/Desktop/campus/qwen/Qwen
python cli_demo.py
```

### 方式3：Web UI Demo

```bash
cd /Users/WebChannel/Desktop/campus/qwen/Qwen
python web_demo.py
# 访问生成的链接（如 http://localhost:7860）
```

### 方式4：OpenAI 格式 API 服务

```bash
cd /Users/WebChannel/Desktop/campus/qwen/Qwen
python openai_api.py
# 服务启动在 http://localhost:8000
```

调用示例：
```python
import openai

openai.api_base = "http://localhost:8000/v1"
openai.api_key = "none"

# 调用 API
response = openai.ChatCompletion.create(
    model="Qwen",
    messages=[{"role": "user", "content": "你好"}],
    stream=False
)
print(response.choices[0].message.content)
```

---

## 问答应用

### 简单问答服务

创建 `simple_qa.py`：

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from typing import List, Dict

class QwenQAService:
    def __init__(self, model_path="Qwen/Qwen-7B-Chat"):
        self.tokenizer = AutoTokenizer.from_pretrained(
            model_path, 
            trust_remote_code=True
        )
        self.model = AutoModelForCausalLM.from_pretrained(
            model_path,
            device_map="auto",
            trust_remote_code=True
        ).eval()
        
    def ask(self, question: str, history: List = None) -> str:
        """单轮问答"""
        response, history = self.model.chat(
            self.tokenizer, 
            question, 
            history=history
        )
        return response, history
    
    def batch_ask(self, questions: List[str]) -> List[str]:
        """批量问答"""
        answers = []
        for q in questions:
            response, _ = self.ask(q)
            answers.append(response)
        return answers

# 使用示例
if __name__ == "__main__":
    qa = QwenQAService()
    
    # 单个问题
    answer, history = qa.ask("什么是机器学习？")
    print(f"回答: {answer}")
    
    # 多轮对话
    answer, history = qa.ask("它有哪些应用？", history=history)
    print(f"回答: {answer}")
```

---

## 知识库检索（RAG）

### 基于 LangChain 的知识库问答

创建 `rag_qa.py`：

```python
from langchain.vectorstores import FAISS
from langchain.embeddings import HuggingFaceEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.document_loaders import TextLoader, DirectoryLoader
from transformers import AutoModelForCausalLM, AutoTokenizer

class QwenRAGSystem:
    def __init__(self, knowledge_base_path: str, model_path="Qwen/Qwen-7B-Chat"):
        # 加载模型
        self.tokenizer = AutoTokenizer.from_pretrained(
            model_path, 
            trust_remote_code=True
        )
        self.model = AutoModelForCausalLM.from_pretrained(
            model_path,
            device_map="auto",
            trust_remote_code=True
        ).eval()
        
        # 加载知识库
        self.vector_store = self._build_knowledge_base(knowledge_base_path)
    
    def _build_knowledge_base(self, kb_path: str):
        """构建向量知识库"""
        # 加载文档
        loader = DirectoryLoader(kb_path, glob="**/*.txt", loader_cls=TextLoader)
        documents = loader.load()
        
        # 文本切分
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50
        )
        docs = text_splitter.split_documents(documents)
        
        # 向量化
        embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
        )
        vector_store = FAISS.from_documents(docs, embeddings)
        return vector_store
    
    def search_and_answer(self, question: str, top_k: int = 3) -> str:
        """检索知识库并回答"""
        # 检索相关文档
        docs = self.vector_store.similarity_search(question, k=top_k)
        context = "\n\n".join([doc.page_content for doc in docs])
        
        # 构建提示词
        prompt = f"""基于以下参考资料回答问题。如果参考资料中没有相关信息，请说"根据提供的资料无法回答"。

参考资料：
{context}

问题：{question}

回答："""
        
        # 生成回答
        response, _ = self.model.chat(self.tokenizer, prompt, history=None)
        return response

# 使用示例
if __name__ == "__main__":
    # 准备知识库（将题库文本文件放在 knowledge_base/ 目录）
    rag = QwenRAGSystem(knowledge_base_path="./knowledge_base")
    
    # 检索式问答
    question = "高等数学第五章的重点内容有哪些？"
    answer = rag.search_and_answer(question)
    print(f"问题: {question}")
    print(f"回答: {answer}")
```

### 题库文件准备

在项目根目录创建 `knowledge_base/` 文件夹：

```bash
mkdir -p knowledge_base
```

将题库整理成文本文件，例如 `knowledge_base/math_questions.txt`：

```
题目1：求函数f(x)=x²+2x-3的极值
答案：对f(x)求导：f'(x)=2x+2，令f'(x)=0，解得x=-1，f(-1)=-4为极小值。

题目2：判断级数∑(1/n²)的敛散性
答案：该级数为p级数，p=2>1，故级数收敛。

...
```

---

## 题库生图

### 使用 Qwen-VL 生成题目配图

如果需要根据题目生成图片，可以：

1. **方案1：调用阿里云 DashScope API（万象绘画）**

```python
import dashscope
from dashscope import ImageSynthesis

dashscope.api_key = "your-api-key"

def generate_image_from_question(question_text: str) -> str:
    """根据题目描述生成配图"""
    # 提取题目的视觉描述
    prompt = f"为以下题目生成示意图：{question_text}"
    
    rsp = ImageSynthesis.call(
        model=ImageSynthesis.Models.wanx_v1,
        prompt=prompt,
        n=1,
        size='1024*1024'
    )
    
    if rsp.status_code == 200:
        return rsp.output.results[0].url
    else:
        return None

# 使用示例
question = "一个小球从10米高处自由落体，计算落地时间"
image_url = generate_image_from_question(question)
print(f"生成的图片URL: {image_url}")
```

2. **方案2：集成 Stable Diffusion（本地生成）**

```python
from diffusers import StableDiffusionPipeline
import torch

class QuestionImageGenerator:
    def __init__(self):
        self.pipe = StableDiffusionPipeline.from_pretrained(
            "runwayml/stable-diffusion-v1-5",
            torch_dtype=torch.float16
        ).to("cuda")
    
    def generate_diagram(self, question: str, save_path: str):
        """生成题目示意图"""
        # 使用 Qwen 提取关键视觉元素
        prompt = f"diagram of {question}, simple illustration, educational"
        image = self.pipe(prompt).images[0]
        image.save(save_path)
        return save_path
```

---

## 与校园智能体集成

### 集成到期末复习助手

修改 `/Users/WebChannel/Desktop/campus/campus-agent-ui/src/pages/Review.tsx` 的后端调用：

```typescript
// 前端调用示例
const generateQuestions = async (course: string, keyword: string) => {
  const response = await fetch('http://localhost:8000/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'Qwen',
      messages: [
        {
          role: 'user',
          content: `请根据课程"${course}"和知识点"${keyword}"生成5道选择题，包含答案和解析。`
        }
      ]
    })
  });
  const data = await response.json();
  return data.choices[0].message.content;
};
```

### 创建后端 API 服务

创建 `backend/qwen_service.py`：

```python
from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoModelForCausalLM, AutoTokenizer

app = FastAPI()

# 加载模型（全局变量，避免重复加载）
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen-7B-Chat", trust_remote_code=True)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen-7B-Chat",
    device_map="auto",
    trust_remote_code=True
).eval()

class QuestionRequest(BaseModel):
    course: str
    keyword: str
    count: int = 5

@app.post("/api/generate-questions")
async def generate_questions(req: QuestionRequest):
    prompt = f"""你是一位资深的出题老师。请根据以下信息生成{req.count}道{req.course}课程的选择题：

知识点：{req.keyword}

要求：
1. 题目贴合大学教学内容
2. 每道题包含4个选项（A/B/C/D）
3. 提供正确答案和详细解析

请按照以下格式输出：
题目1：[题干]
A. [选项A]
B. [选项B]
C. [选项C]
D. [选项D]
答案：[正确答案]
解析：[详细解析]
"""
    
    response, _ = model.chat(tokenizer, prompt, history=None)
    return {"questions": response}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
```

启动服务：
```bash
python backend/qwen_service.py
```

---

## 性能优化建议

### 1. 使用量化模型（降低显存占用）

```python
# Int4 量化模型
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen-7B-Chat-Int4",
    device_map="auto",
    trust_remote_code=True
).eval()
```

### 2. 使用 vLLM 加速推理

```bash
pip install vllm

# 启动 vLLM 服务
python -m vllm.entrypoints.openai.api_server \
    --model Qwen/Qwen-7B-Chat \
    --trust-remote-code \
    --tensor-parallel-size 1
```

### 3. 批量推理

参考 `/Users/WebChannel/Desktop/campus/qwen/Qwen/README_CN.md` 的批量推理示例。

---

## 常见问题

### Q1: 显存不足怎么办？
- 使用 Int4/Int8 量化模型
- 开启 KV cache 量化：`use_cache_quantization=True`
- 使用 CPU 推理（较慢）：`device_map="cpu"`

### Q2: 如何切换到 Qwen3？
Qwen3 支持思考模式，使用方法见 `/Users/WebChannel/Desktop/campus/qwen/Qwen3/README.md`

### Q3: 如何微调模型？
参考 `/Users/WebChannel/Desktop/campus/qwen/Qwen/finetune.py` 和相关文档。

---

## 参考资源

- Qwen 官方文档: <https://github.com/QwenLM/Qwen>
- Qwen3 文档: <https://qwen.readthedocs.io/>
- DashScope API: <https://dashscope.aliyun.com>
- 本地文件路径: `/Users/WebChannel/Desktop/campus/qwen/`

---

**创建日期**: 2026-07-03  
**作者**: 校园智能体项目组
