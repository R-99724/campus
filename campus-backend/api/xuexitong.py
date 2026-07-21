"""
学习通API路由
"""
from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import List, Optional, Dict
from pathlib import Path
import asyncio
import json

from services.xuexitong_service import XuexitongService
from services.document_service import DocumentService
from services.qwen_service import get_qwen_service
from utils.logger import get_logger
from core.config import get_settings

router = APIRouter(prefix="/api/xuexitong", tags=["学习通"])
logger = get_logger(__name__)
settings = get_settings()

# 简单的内存 session 存储（生产环境应该用 Redis）
session_store: Dict[str, dict] = {}


# Pydantic模型定义
class LoginPasswordRequest(BaseModel):
    account: str
    password: str
    fid: str = ""


class LoginSMSRequest(BaseModel):
    phone: str
    code: str
    fid: str = ""


class SendSMSRequest(BaseModel):
    phone: str


class AssignmentRequest(BaseModel):
    course_id: str
    class_id: str


class WorkDetailRequest(BaseModel):
    work_id: str


class SubmitWorkRequest(BaseModel):
    work_id: str
    auto_mode: bool = True  # 全自动或半自动


@router.post("/login/password")
async def login_with_password(request: LoginPasswordRequest):
    """使用账号密码登录"""
    try:
        async with XuexitongService() as service:
            success, message = await service.login_with_password(
                request.account,
                request.password,
                request.fid
            )
            
            if success:
                # 生成 session_id 并保存到内存
                import uuid
                session_id = str(uuid.uuid4())
                session_store[session_id] = {
                    "cookies": service.session_cookies,
                    "user_info": service.user_info
                }
                
                logger.info(f"用户登录成功，session_id: {session_id}")
                
                return {
                    "code": 200,
                    "message": message,
                    "data": {
                        "session_id": session_id,
                        "session": service.session_cookies,
                        "user_info": service.user_info
                    }
                }
            else:
                raise HTTPException(status_code=401, detail=message)
                
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"登录失败: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"服务器错误: {str(e)}")


@router.post("/login/sms/send")
async def send_sms_code(request: SendSMSRequest):
    """发送短信验证码"""
    try:
        async with XuexitongService() as service:
            success, message = await service.send_sms_code(request.phone)
            
            if success:
                return {"code": 200, "message": message}
            else:
                raise HTTPException(status_code=400, detail=message)
                
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"发送验证码失败: {str(e)}", exc_info=True)
        import traceback
        error_detail = f"发送验证码失败: {str(e)}\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=error_detail)


@router.post("/login/sms/verify")
async def login_with_sms(request: LoginSMSRequest):
    """使用验证码登录"""
    try:
        async with XuexitongService() as service:
            success, message = await service.login_with_sms(
                request.phone,
                request.code,
                request.fid
            )
            
            if success:
                return {
                    "code": 200,
                    "message": message,
                    "data": {
                        "session": service.session_cookies,
                        "user_info": service.user_info
                    }
                }
            else:
                raise HTTPException(status_code=401, detail=message)
                
    except Exception as e:
        logger.error(f"验证码登录失败: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/courses")
async def get_courses(session_id: str):
    """获取课程列表"""
    try:
        # 从 session_store 恢复 cookies
        if session_id not in session_store:
            raise HTTPException(status_code=401, detail="Session 已过期，请重新登录")
        
        session_data = session_store[session_id]
        cookies = session_data.get("cookies", {})
        
        async with XuexitongService() as service:
            # 恢复 session
            service.session_cookies = cookies
            
            # 获取课程列表
            courses = await service.get_courses()
            
            return {
                "code": 200,
                "data": {
                    "courses": courses,
                    "total": len(courses)
                }
            }
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"获取课程失败: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/assignments")
async def get_assignments(session_id: str, course_id: str, class_id: str):
    """获取作业列表"""
    try:
        # 从 session_store 恢复 cookies
        if session_id not in session_store:
            raise HTTPException(status_code=401, detail="Session 已过期，请重新登录")
        
        session_data = session_store[session_id]
        cookies = session_data.get("cookies", {})
        
        async with XuexitongService() as service:
            # 恢复 session
            service.session_cookies = cookies
            
            # 获取作业列表
            assignments = await service.get_assignments(course_id, class_id)
            
            return {
                "code": 200,
                "data": {
                    "assignments": assignments,
                    "total": len(assignments)
                }
            }
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"获取作业失败: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/work/detail")
async def get_work_detail(request: WorkDetailRequest):
    """获取作业详情"""
    try:
        async with XuexitongService() as service:
            detail = await service.get_assignment_detail(request.work_id)
            
            if detail:
                return {"code": 200, "data": detail}
            else:
                raise HTTPException(status_code=404, detail="作业不存在")
                
    except Exception as e:
        logger.error(f"获取作业详情失败: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/work/submit")
async def submit_work(request: SubmitWorkRequest):
    """
    自动完成并提交作业
    完整流程：下载附件 -> AI分析 -> 生成答案 -> 创建Word -> 上传 -> 提交
    """
    try:
        logger.info(f"开始处理作业: {request.work_id}, 模式: {'全自动' if request.auto_mode else '半自动'}")
        
        async with XuexitongService() as xuexitong:
            # 1. 获取作业详情
            detail = await xuexitong.get_assignment_detail(request.work_id)
            if not detail:
                raise HTTPException(status_code=404, detail="作业不存在")
            
            attachments = detail.get("attachments", [])
            requirement = detail.get("requirement", "")
            
            if not attachments:
                raise HTTPException(status_code=400, detail="该作业没有附件")
            
            # 2. 下载附件
            logger.info(f"开始下载 {len(attachments)} 个附件")
            download_dir = Path(settings.DOWNLOAD_DIR) / request.work_id
            download_dir.mkdir(parents=True, exist_ok=True)
            
            downloaded_files = []
            for attach in attachments:
                file_name = attach["name"]
                file_path = download_dir / file_name
                
                success = await xuexitong.download_attachment(attach["url"], file_path)
                if success:
                    downloaded_files.append(file_path)
            
            if not downloaded_files:
                raise HTTPException(status_code=500, detail="附件下载失败")
            
            # 3. 解析文档内容
            logger.info("解析文档内容")
            doc_service = DocumentService()
            all_content = []
            
            for file_path in downloaded_files:
                content = doc_service.extract_document_content(file_path)
                if content:
                    all_content.append(content)
            
            full_text = "\n\n".join(all_content)
            
            # 4. 解析题目
            questions = doc_service.parse_questions_from_text(full_text)
            
            if not questions:
                # 如果无法解析题目，当作整体文档处理
                questions = [{
                    "number": 1,
                    "content": full_text[:500] + "...",
                    "type": "document"
                }]
            
            logger.info(f"解析到 {len(questions)} 道题目")
            
            # 5. AI生成答案
            logger.info("AI生成答案中...")
            qwen = get_qwen_service()
            
            context = f"作业要求：{requirement}\n\n" if requirement else ""
            answers = await qwen.batch_generate_answers(questions, context)
            
            if not answers:
                raise HTTPException(status_code=500, detail="AI生成答案失败")
            
            # 6. 创建答案Word文档
            logger.info("生成答案文档")
            upload_dir = Path(settings.UPLOAD_DIR) / request.work_id
            upload_dir.mkdir(parents=True, exist_ok=True)
            
            answer_file = upload_dir / f"作业答案_{request.work_id}.docx"
            success = doc_service.create_answer_document(questions, answers, answer_file)
            
            if not success:
                raise HTTPException(status_code=500, detail="答案文档生成失败")
            
            # 7. 如果是半自动模式，返回预览
            if not request.auto_mode:
                return {
                    "code": 200,
                    "message": "答案已生成，请预览确认",
                    "data": {
                        "questions": questions,
                        "answers": answers,
                        "answer_file": str(answer_file),
                        "preview_mode": True
                    }
                }
            
            # 8. 全自动模式：上传答案
            logger.info("上传答案文档")
            object_id = await xuexitong.upload_attachment(answer_file, request.work_id)
            
            if not object_id:
                raise HTTPException(status_code=500, detail="答案文档上传失败")
            
            # 9. 提交作业
            logger.info("提交作业")
            submit_success, submit_message = await xuexitong.submit_assignment(
                request.work_id,
                [object_id],
                content="已完成作业，请查看附件。"
            )
            
            if submit_success:
                return {
                    "code": 200,
                    "message": "作业提交成功",
                    "data": {
                        "work_id": request.work_id,
                        "questions_count": len(questions),
                        "answer_file": str(answer_file),
                        "submitted_at": "now"
                    }
                }
            else:
                raise HTTPException(status_code=500, detail=submit_message)
                
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"作业处理失败: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
