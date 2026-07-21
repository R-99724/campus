"""
文档处理服务
支持Word、PDF文档的读取、解析和生成
"""
from pathlib import Path
from typing import Dict, List, Optional
import docx
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
import PyPDF2
import mammoth

from utils.logger import get_logger

logger = get_logger(__name__)


class DocumentService:
    """文档处理服务"""
    
    @staticmethod
    def read_word(file_path: Path) -> str:
        """
        读取Word文档内容
        
        Args:
            file_path: Word文档路径
        
        Returns:
            文档文本内容
        """
        try:
            logger.info(f"读取Word文档: {file_path}")
            
            doc = Document(file_path)
            content = []
            
            for paragraph in doc.paragraphs:
                if paragraph.text.strip():
                    content.append(paragraph.text)
            
            # 读取表格内容
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text for cell in row.cells]
                    content.append(" | ".join(row_text))
            
            full_content = "\n".join(content)
            logger.info(f"Word文档读取成功，字数: {len(full_content)}")
            
            return full_content
            
        except Exception as e:
            logger.error(f"读取Word文档失败: {str(e)}")
            return ""
    
    @staticmethod
    def read_pdf(file_path: Path) -> str:
        """
        读取PDF文档内容
        
        Args:
            file_path: PDF文档路径
        
        Returns:
            文档文本内容
        """
        try:
            logger.info(f"读取PDF文档: {file_path}")
            
            content = []
            
            with file_path.open('rb') as f:
                pdf_reader = PyPDF2.PdfReader(f)
                
                for page_num in range(len(pdf_reader.pages)):
                    page = pdf_reader.pages[page_num]
                    text = page.extract_text()
                    if text.strip():
                        content.append(text)
            
            full_content = "\n".join(content)
            logger.info(f"PDF文档读取成功，字数: {len(full_content)}")
            
            return full_content
            
        except Exception as e:
            logger.error(f"读取PDF文档失败: {str(e)}")
            return ""
    
    @staticmethod
    def parse_questions_from_text(text: str) -> List[Dict]:
        """
        从文本中解析题目
        
        Args:
            text: 文档文本内容
        
        Returns:
            题目列表
        """
        try:
            logger.info("解析题目内容")
            
            questions = []
            lines = text.split('\n')
            
            current_question = None
            question_number = 1
            
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                
                # 识别题目标题（如：1、2、一、二、题目1）
                if any([
                    line.startswith(f"{i}、") or line.startswith(f"{i}.") 
                    for i in range(1, 100)
                ]) or "题目" in line[:10]:
                    
                    # 保存上一个题目
                    if current_question:
                        questions.append(current_question)
                    
                    # 创建新题目
                    current_question = {
                        "number": question_number,
                        "content": line,
                        "type": "unknown",
                        "answer": ""
                    }
                    question_number += 1
                    
                elif current_question:
                    # 追加到当前题目内容
                    current_question["content"] += "\n" + line
            
            # 保存最后一个题目
            if current_question:
                questions.append(current_question)
            
            logger.info(f"解析到 {len(questions)} 道题目")
            return questions
            
        except Exception as e:
            logger.error(f"解析题目失败: {str(e)}")
            return []
    
    @staticmethod
    def create_answer_document(questions: List[Dict], answers: List[str], output_path: Path) -> bool:
        """
        创建答案Word文档
        
        Args:
            questions: 题目列表
            answers: 答案列表
            output_path: 输出路径
        
        Returns:
            是否成功
        """
        try:
            logger.info(f"生成答案文档: {output_path}")
            
            # 创建Word文档
            doc = Document()
            
            # 设置标题
            title = doc.add_heading('作业答案', level=1)
            title.alignment = WD_ALIGN_PARAGRAPH.CENTER
            
            # 添加题目和答案
            for i, (question, answer) in enumerate(zip(questions, answers), 1):
                # 题目
                question_para = doc.add_paragraph()
                question_run = question_para.add_run(f"题目 {i}：")
                question_run.bold = True
                question_run.font.size = Pt(12)
                
                # 题目内容
                content_para = doc.add_paragraph(question.get("content", ""))
                content_para.paragraph_format.left_indent = Inches(0.5)
                
                # 答案
                answer_para = doc.add_paragraph()
                answer_run = answer_para.add_run("答案：")
                answer_run.bold = True
                answer_run.font.color.rgb = RGBColor(0, 112, 192)
                
                # 答案内容
                answer_content = doc.add_paragraph(answer)
                answer_content.paragraph_format.left_indent = Inches(0.5)
                
                # 添加分隔线
                doc.add_paragraph("_" * 60)
            
            # 保存文档
            output_path.parent.mkdir(parents=True, exist_ok=True)
            doc.save(str(output_path))
            
            logger.info("答案文档生成成功")
            return True
            
        except Exception as e:
            logger.error(f"生成答案文档失败: {str(e)}")
            return False
    
    @staticmethod
    def get_file_type(file_path: Path) -> Optional[str]:
        """
        获取文件类型
        
        Args:
            file_path: 文件路径
        
        Returns:
            文件类型（word/pdf/unknown）
        """
        suffix = file_path.suffix.lower()
        
        if suffix in ['.doc', '.docx']:
            return 'word'
        elif suffix == '.pdf':
            return 'pdf'
        else:
            return 'unknown'
    
    @staticmethod
    def extract_document_content(file_path: Path) -> str:
        """
        智能提取文档内容（自动识别类型）
        
        Args:
            file_path: 文件路径
        
        Returns:
            文档内容
        """
        file_type = DocumentService.get_file_type(file_path)
        
        if file_type == 'word':
            return DocumentService.read_word(file_path)
        elif file_type == 'pdf':
            return DocumentService.read_pdf(file_path)
        else:
            logger.warning(f"不支持的文件类型: {file_path.suffix}")
            return ""


if __name__ == "__main__":
    # 测试代码
    service = DocumentService()
    
    # 测试解析题目
    sample_text = """
    1、什么是人工智能？
    请简要说明人工智能的定义和应用领域。
    
    2、机器学习的主要分类有哪些？
    列举并说明监督学习、无监督学习和强化学习的区别。
    """
    
    questions = service.parse_questions_from_text(sample_text)
    print(f"解析到 {len(questions)} 道题目")
    
    # 测试生成答案文档
    answers = [
        "人工智能是计算机科学的一个分支，研究如何让机器模拟人类智能...",
        "机器学习主要分为三类：1. 监督学习... 2. 无监督学习... 3. 强化学习..."
    ]
    
    output_path = Path("test_answer.docx")
    success = service.create_answer_document(questions, answers, output_path)
    print(f"生成文档: {success}")
