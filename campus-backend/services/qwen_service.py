"""
AI服务 - Qwen模型集成
支持本地模型和在线API两种模式
"""
from typing import List, Dict, Optional
from pathlib import Path
import asyncio

from utils.logger import get_logger
from core.config import get_settings

logger = get_logger(__name__)
settings = get_settings()


class QwenService:
    """AI服务 - 支持Qwen本地/在线和OpenAI"""
    
    def __init__(self):
        self.mode = settings.AI_MODE
        self.model = None
        self.tokenizer = None
        self.openai_client = None
        
        if self.mode == "local":
            self._init_local_model()
        elif self.mode == "online":
            self._init_online_api()
        elif self.mode == "openai":
            self._init_openai_api()
    
    def _init_local_model(self):
        """初始化本地Qwen模型"""
        try:
            logger.info("初始化本地Qwen模型")
            
            from transformers import AutoModelForCausalLM, AutoTokenizer
            
            model_path = settings.QWEN_MODEL_PATH
            logger.info(f"加载模型: {model_path}")
            
            self.tokenizer = AutoTokenizer.from_pretrained(
                model_path,
                trust_remote_code=True
            )
            
            self.model = AutoModelForCausalLM.from_pretrained(
                model_path,
                device_map="auto",
                trust_remote_code=True
            ).eval()
            
            logger.info("本地模型加载成功")
            
        except Exception as e:
            logger.error(f"本地模型初始化失败: {str(e)}")
            logger.warning("将降级为在线API模式")
            self.mode = "online"
            self._init_online_api()
    
    def _init_online_api(self):
        """初始化在线DashScope API"""
        try:
            logger.info("初始化DashScope API")
            
            if not settings.DASHSCOPE_API_KEY:
                logger.warning("未配置DASHSCOPE_API_KEY，请在.env中配置")
                return
            
            import dashscope
            dashscope.api_key = settings.DASHSCOPE_API_KEY
            
            logger.info("在线API初始化成功")
            
        except Exception as e:
            logger.error(f"在线API初始化失败: {str(e)}")
    
    def _init_openai_api(self):
        """初始化OpenAI API（支持中转站）"""
        try:
            logger.info("初始化OpenAI API")
            
            if not settings.OPENAI_API_KEY:
                logger.warning("未配置OPENAI_API_KEY，请在.env中配置")
                return
            
            from openai import AsyncOpenAI
            
            self.openai_client = AsyncOpenAI(
                api_key=settings.OPENAI_API_KEY,
                base_url=settings.OPENAI_BASE_URL
            )
            
            logger.info(f"OpenAI API初始化成功 - Base URL: {settings.OPENAI_BASE_URL}")
            
        except Exception as e:
            logger.error(f"OpenAI API初始化失败: {str(e)}")
    
    async def generate_answer(self, question: str, context: str = "") -> str:
        """
        生成答案
        
        Args:
            question: 问题内容
            context: 上下文（题目要求、参考资料等）
        
        Returns:
            生成的答案
        """
        try:
            if self.mode == "local":
                return await self._generate_local(question, context)
            elif self.mode == "online":
                return await self._generate_online(question, context)
            elif self.mode == "openai":
                return await self._generate_openai(question, context)
            else:
                logger.error(f"未知的AI模式: {self.mode}")
                return ""
                
        except Exception as e:
            logger.error(f"生成答案失败: {str(e)}")
            return f"生成答案时出错: {str(e)}"
    
    async def _generate_local(self, question: str, context: str = "") -> str:
        """使用本地模型生成答案"""
        try:
            # 构建提示词
            prompt = self._build_prompt(question, context)
            
            # 异步生成（避免阻塞）
            loop = asyncio.get_event_loop()
            response = await loop.run_in_executor(
                None,
                self._sync_generate_local,
                prompt
            )
            
            return response
            
        except Exception as e:
            logger.error(f"本地生成失败: {str(e)}")
            return ""
    
    def _sync_generate_local(self, prompt: str) -> str:
        """同步本地生成（在executor中运行）"""
        response, _ = self.model.chat(self.tokenizer, prompt, history=None)
        return response
    
    async def _generate_online(self, question: str, context: str = "") -> str:
        """使用在线API生成答案"""
        try:
            import dashscope
            from dashscope import Generation
            
            # 构建提示词
            prompt = self._build_prompt(question, context)
            
            # 调用API
            response = await asyncio.to_thread(
                Generation.call,
                model=Generation.Models.qwen_turbo,
                prompt=prompt,
                result_format='message'
            )
            
            if response.status_code == 200:
                answer = response.output.text
                logger.info("在线API生成成功")
                return answer
            else:
                logger.error(f"在线API调用失败: {response.message}")
                return ""
                
        except Exception as e:
            logger.error(f"在线生成失败: {str(e)}")
            return ""
    
    async def _generate_openai(self, question: str, context: str = "") -> str:
        """使用OpenAI API生成答案（支持中转站）"""
        try:
            if not self.openai_client:
                logger.error("OpenAI客户端未初始化")
                return ""
            
            # 构建消息
            messages = []
            
            if context:
                messages.append({
                    "role": "system",
                    "content": f"""你是一位专业的学术助手。请根据以下背景信息回答问题。

背景信息：
{context}

要求：
1. 回答要准确、专业、详细
2. 如果是论述题，请分点作答
3. 如果是计算题，请给出详细步骤
4. 保持学术规范的语言风格"""
                })
            else:
                messages.append({
                    "role": "system",
                    "content": "你是一位专业的学术助手，请准确、专业、详细地回答问题。"
                })
            
            messages.append({
                "role": "user",
                "content": question
            })
            
            # 调用API
            response = await self.openai_client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=messages,
                temperature=0.7,
                max_tokens=2000
            )
            
            answer = response.choices[0].message.content
            logger.info("OpenAI API生成成功")
            return answer
            
        except Exception as e:
            logger.error(f"OpenAI生成失败: {str(e)}")
            return ""
    
    def _build_prompt(self, question: str, context: str = "") -> str:
        """构建提示词"""
        if context:
            prompt = f"""你是一位专业的学术助手，请根据以下背景信息回答问题。

背景信息：
{context}

问题：
{question}

要求：
1. 回答要准确、专业、详细
2. 如果是论述题，请分点作答
3. 如果需要计算，请给出详细步骤
4. 语言要规范，适合作为作业答案

回答："""
        else:
            prompt = f"""请回答以下问题，要求准确、专业、详细：

问题：{question}

回答："""
        
        return prompt
    
    async def batch_generate_answers(self, questions: List[Dict], context: str = "") -> List[str]:
        """
        批量生成答案
        
        Args:
            questions: 题目列表
            context: 共同的上下文
        
        Returns:
            答案列表
        """
        try:
            logger.info(f"批量生成 {len(questions)} 个答案")
            
            answers = []
            
            for i, question in enumerate(questions, 1):
                question_text = question.get("content", "")
                logger.info(f"生成第 {i}/{len(questions)} 个答案")
                
                answer = await self.generate_answer(question_text, context)
                answers.append(answer)
                
                # 避免请求过快
                if i < len(questions):
                    await asyncio.sleep(1)
            
            logger.info("批量生成完成")
            return answers
            
        except Exception as e:
            logger.error(f"批量生成失败: {str(e)}")
            return []
    
    async def analyze_document(self, document_text: str) -> Dict:
        """
        分析文档内容，提取题目和要求
        
        Args:
            document_text: 文档文本内容
        
        Returns:
            分析结果
        """
        try:
            logger.info("分析文档内容")
            
            prompt = f"""请分析以下作业文档内容，提取关键信息：

文档内容：
{document_text[:2000]}  # 限制长度

请识别：
1. 这是什么类型的作业（论述题、案例分析、实验报告等）
2. 有多少道题目
3. 每道题的核心要求是什么

请以JSON格式返回，格式如下：
{{
    "type": "作业类型",
    "question_count": 题目数量,
    "questions": [
        {{"number": 1, "content": "题目内容", "requirement": "作答要求"}}
    ]
}}
"""
            
            response = await self.generate_answer(prompt)
            
            # 尝试解析JSON
            import json
            try:
                result = json.loads(response)
                return result
            except:
                # 如果不是JSON，返回原始文本
                return {"analysis": response}
                
        except Exception as e:
            logger.error(f"文档分析失败: {str(e)}")
            return {}
    
    async def improve_answer(self, question: str, draft_answer: str) -> str:
        """
        优化答案质量
        
        Args:
            question: 问题
            draft_answer: 初稿答案
        
        Returns:
            优化后的答案
        """
        try:
            prompt = f"""请优化以下答案，使其更加专业、完整、规范：

问题：
{question}

初稿答案：
{draft_answer}

优化要求：
1. 补充遗漏的要点
2. 优化语言表达
3. 添加必要的例子或说明
4. 保持学术规范

优化后的答案："""
            
            improved = await self.generate_answer(prompt)
            return improved
            
        except Exception as e:
            logger.error(f"答案优化失败: {str(e)}")
            return draft_answer


# 全局单例
_qwen_service = None

def get_qwen_service() -> QwenService:
    """获取Qwen服务单例"""
    global _qwen_service
    if _qwen_service is None:
        _qwen_service = QwenService()
    return _qwen_service


if __name__ == "__main__":
    # 测试代码
    async def test():
        service = QwenService()
        
        # 测试生成答案
        question = "什么是机器学习？请简要说明其主要分类。"
        answer = await service.generate_answer(question)
        print(f"问题: {question}")
        print(f"答案: {answer}")
        
        # 测试批量生成
        questions = [
            {"content": "什么是深度学习？"},
            {"content": "神经网络的基本组成是什么？"},
        ]
        answers = await service.batch_generate_answers(questions)
        print(f"\n批量生成结果: {len(answers)} 个答案")
    
    asyncio.run(test())
