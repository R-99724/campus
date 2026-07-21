"""
学习通自动化服务
支持登录、拉取作业、下载附件、上传答案、提交作业
"""
import httpx
import asyncio
from typing import List, Dict, Optional, Tuple
from urllib.parse import urljoin, urlparse, parse_qs
from bs4 import BeautifulSoup
import json
from Crypto.Cipher import DES
from Crypto.Util.Padding import pad
import binascii
import re
from pathlib import Path

from utils.logger import get_logger
from core.config import get_settings
from services.anti_detection import anti_detection

logger = get_logger(__name__)
settings = get_settings()


def des_encrypt_password(password: str) -> str:
    """
    使用 DES 加密密码（学习通专用）
    密钥：u2oh6Vu^HWe40fj
    模式：ECB
    填充：PKCS7
    """
    key = b'u2oh6Vu^HWe40fj'  # 16字节但DES只用前8字节
    cipher = DES.new(key[:8], DES.MODE_ECB)
    
    # 将密码转为字节并进行 PKCS7 填充
    padded_data = pad(password.encode('utf-8'), DES.block_size)
    
    # 加密
    encrypted = cipher.encrypt(padded_data)
    
    # 转为十六进制字符串（不包括前缀）
    return binascii.hexlify(encrypted).decode('utf-8')

class XuexitongService:
    """学习通服务类"""
    
    def __init__(self):
        self.client: Optional[httpx.AsyncClient] = None
        self.session_cookies: Dict[str, str] = {}
        self.user_info: Dict = {}
        
    async def __aenter__(self):
        """异步上下文管理器入口"""
        self.client = httpx.AsyncClient(
            timeout=30.0,
            follow_redirects=True,
            headers=anti_detection.get_random_headers()
        )
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """异步上下文管理器出口"""
        if self.client:
            await self.client.aclose()
    
    async def login_with_password(self, account: str, password: str, fid: str = "") -> Tuple[bool, str]:
        """
        使用学号/手机号+密码登录（真实调用学习通API）
        
        Args:
            account: 学号或手机号
            password: 密码
            fid: 学校机构ID（可选）
        
        Returns:
            (是否成功, 消息/错误信息)
        """
        try:
            logger.info("开始登录学习通", account=account[:3] + "****")
            
            # 防风控延迟
            await anti_detection.random_delay()
            
            # 第一步：访问登录页面获取必要的cookie
            login_page_url = "https://passport2.chaoxing.com/login?fid=&newversion=true&refer=https%3A%2F%2Fi.chaoxing.com"
            
            page_response = await self.client.get(
                login_page_url,
                headers=anti_detection.get_random_headers()
            )
            
            logger.info(f"登录页面访问成功，获取cookies: {dict(page_response.cookies)}")
            
            # 第二步：对密码进行 DES 加密
            encrypted_password = des_encrypt_password(password)
            logger.info(f"密码加密完成: {password[:2]}*** -> {encrypted_password[:10]}...")
            
            # 第三步：提交登录到真实的API
            # 正确的登录API端点是 /fanyalogin
            login_api_url = "https://passport2.chaoxing.com/fanyalogin"
            
            # 准备登录数据（使用加密后的密码）
            login_data = {
                "fid": fid if fid else "-1",
                "pid": "-1",
                "uname": account,
                "password": encrypted_password,  # 使用加密后的密码
                "refer": "https%3A%2F%2Fi.chaoxing.com",
                "t": "true",
                "forbidotherlogin": "0",
                "validate": "",
                "doubleFactorLogin": "0",
                "independentId": "0",
            }
            
            # 发送登录请求
            response = await self.client.post(
                login_api_url,
                data=login_data,
                headers={
                    **anti_detection.get_random_headers(),
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Referer": login_page_url,
                    "Origin": "https://passport2.chaoxing.com",
                }
            )
            
            # 检查响应
            if response.status_code != 200:
                logger.error(f"登录请求失败: {response.status_code}")
                return False, f"登录请求失败: {response.status_code}"
            
            # 解析JSON响应
            try:
                result = response.json()
                logger.info(f"登录API响应: {result}")
            except Exception as e:
                logger.error(f"解析响应失败: {str(e)}, 响应内容: {response.text[:200]}")
                return False, "登录失败：服务器响应异常"
            
            # 检查登录结果
            if result.get("result") or result.get("status") == True or result.get("status") == "true":
                # 登录成功，保存cookies
                self.session_cookies = dict(response.cookies)
                
                # 合并页面的cookies
                self.session_cookies.update(dict(page_response.cookies))
                
                # 提取用户信息
                self.user_info = {
                    "account": account,
                    "name": result.get("realname", result.get("name", "用户")),
                    "uid": result.get("uid", self.session_cookies.get("_uid", "")),
                }
                
                logger.info("登录成功", user=self.user_info.get("name"), uid=self.user_info.get("uid"))
                return True, "登录成功"
            else:
                error_msg = result.get("msg", "登录失败")
                logger.warning(f"登录失败: {error_msg}")
                return False, error_msg
                
        except Exception as e:
            logger.error(f"登录异常: {str(e)}")
            return False, f"登录异常: {str(e)}"
    
    async def send_sms_code(self, phone: str) -> Tuple[bool, str]:
        """
        发送短信验证码（真实调用学习通API）
        
        Args:
            phone: 手机号
        
        Returns:
            (是否成功, 消息)
        """
        try:
            logger.info("发送验证码", phone=phone[:3] + "****")
            
            await anti_detection.random_delay()
            
            # 学习通发送验证码的真实API
            sms_url = "https://passport2.chaoxing.com/num/code"
            params = {
                "phone": phone,
                "t": "true"
            }
            
            response = await self.client.get(
                sms_url, 
                params=params,
                headers={
                    **anti_detection.get_random_headers(),
                    "Referer": "https://passport2.chaoxing.com/login",
                }
            )
            
            if response.status_code == 200:
                # 学习通返回 "true" 表示发送成功
                if "true" in response.text.lower():
                    logger.info("验证码发送成功")
                    return True, "验证码已发送，请查收短信"
                else:
                    logger.warning(f"验证码发送失败: {response.text}")
                    return False, "验证码发送失败，请稍后重试"
            else:
                return False, f"发送请求失败: {response.status_code}"
                
        except Exception as e:
            logger.error(f"发送验证码异常: {str(e)}")
            return False, f"发送验证码失败: {str(e)}"
    
    async def login_with_sms(self, phone: str, code: str, fid: str = "") -> Tuple[bool, str]:
        """
        使用手机号+验证码登录（真实调用学习通API）
        
        Args:
            phone: 手机号
            code: 验证码
            fid: 学校机构ID
        
        Returns:
            (是否成功, 消息)
        """
        try:
            logger.info("验证码登录", phone=phone[:3] + "****")
            
            await anti_detection.random_delay()
            
            # 第一步：访问登录页面
            login_page_url = "https://passport2.chaoxing.com/login?fid=&newversion=true&refer=https%3A%2F%2Fi.chaoxing.com"
            page_response = await self.client.get(
                login_page_url,
                headers=anti_detection.get_random_headers()
            )
            
            # 第二步：使用 /api/login 接口进行验证码登录
            login_url = "https://passport2.chaoxing.com/api/login"
            data = {
                "fid": fid if fid else "-1",
                "pid": "-1",
                "uname": phone,
                "password": "",  # 验证码登录密码为空
                "code": code,  # 验证码
                "refer": "https%3A%2F%2Fi.chaoxing.com",
                "t": "true",
                "forbidotherlogin": "0",
                "validate": "",
                "doubleFactorLogin": "0",
                "independentId": "0",
            }
            
            response = await self.client.post(
                login_url, 
                data=data,
                headers={
                    **anti_detection.get_random_headers(),
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Referer": login_page_url,
                    "Origin": "https://passport2.chaoxing.com",
                }
            )
            
            if response.status_code == 200:
                try:
                    result = response.json()
                    logger.info(f"验证码登录API响应: {result}")
                except Exception as e:
                    logger.error(f"解析响应失败: {str(e)}")
                    return False, "登录失败：服务器响应异常"
                
                # 检查登录结果
                if result.get("result") or result.get("status") == True or result.get("status") == "true":
                    # 登录成功
                    self.session_cookies = dict(response.cookies)
                    self.session_cookies.update(dict(page_response.cookies))
                    
                    self.user_info = {
                        "phone": phone,
                        "name": result.get("realname", result.get("name", "用户")),
                        "uid": result.get("uid", self.session_cookies.get("_uid", "")),
                    }
                    logger.info("登录成功", user=self.user_info.get("name"))
                    return True, "登录成功"
                else:
                    error_msg = result.get("errorMsg", result.get("msg", "验证码错误或已过期"))
                    logger.warning(f"登录失败: {error_msg}")
                    return False, error_msg
            else:
                return False, f"登录请求失败: {response.status_code}"
                
        except Exception as e:
            logger.error(f"验证码登录异常: {str(e)}")
            return False, f"登录异常: {str(e)}"
    
    async def get_courses(self) -> List[Dict]:
        """
        获取课程列表
        
        Returns:
            课程列表
        """
        try:
            logger.info("获取课程列表")
            
            await anti_detection.random_delay()
            
            # 学习通“我学的课”课程列表接口，返回 HTML 课程卡片
            # 对应页面 JS: _HOST_CP2_ + "/visit/courselistdata"，其中 _HOST_CP2_ = "/mooc-ans"
            courses_url = "https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata"
            response = await self.client.post(
                courses_url,
                data={
                    "courseType": "1",
                    "courseFolderId": "0",
                    "baseEducation": "0",
                    "superstarClass": "",
                    "courseFolderSize": "0",
                },
                cookies=self.session_cookies,
                headers={
                    **anti_detection.get_random_headers(),
                    "Accept": "text/html, */*; q=0.01",
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                    "Referer": "https://mooc1-1.chaoxing.com/mooc-ans/visit/interaction",
                    "X-Requested-With": "XMLHttpRequest",
                }
            )
            
            if response.status_code == 200:
                html = response.text
                soup = BeautifulSoup(html, 'html.parser')
                courses = []
                seen = set()

                course_elements = soup.select("#courseList li.course, li.course, [id^=course_]")
                for elem in course_elements:
                    elem_id = elem.get("id", "")
                    course_id = elem.get("courseid") or elem.get("courseId") or ""
                    class_id = elem.get("clazzid") or elem.get("clazzId") or ""
                    cpi = elem.get("personid") or elem.get("personId") or elem.get("cpi") or ""

                    if not course_id or not class_id:
                        match = re.search(r"course_(\\d+)_(\\d+)", elem_id)
                        if match:
                            course_id, class_id = match.groups()
                    if not course_id or not class_id:
                        continue

                    if (course_id, class_id) in seen:
                        continue
                    seen.add((course_id, class_id))

                    text = elem.get_text(" ", strip=True)
                    title = ""
                    title_elem = elem.select_one(".course-name[title], .course-name, h3[title], h3, a[title]")
                    if title_elem:
                        title = title_elem.get("title", "").strip() or title_elem.get_text(" ", strip=True)
                    if not title:
                        name_elem = elem.find(["h3", "h2"])
                        if name_elem:
                            title = name_elem.get_text(" ", strip=True)
                    if not title:
                        title_match = re.search(r"title=['\"]([^'\"]+)['\"]", str(elem))
                        title = title_match.group(1).strip() if title_match else ""
                    if not title:
                        # 去掉操作文字，尽量保留课程名
                        title = re.sub(r"(移动到|退课|编辑|删除|置顶|取消置顶|开课时间[:：].*)", " ", text).strip().split("  ")[0]

                    teacher = ""
                    teacher_match = re.search(r"(?:教师|老师|授课教师)[:：]?\s*([^\s]+)", text)
                    if teacher_match:
                        teacher = teacher_match.group(1).strip()

                    courses.append({
                        "id": course_id,
                        "courseId": course_id,
                        "classId": class_id,
                        "cpi": cpi,
                        "name": title or f"课程 {course_id}",
                        "teacherName": teacher,
                    })
                
                logger.info(f"获取到 {len(courses)} 门课程")
                return courses
            else:
                logger.error(f"获取课程列表失败: {response.status_code}, {response.text[:200]}")
                return []
                
        except Exception as e:
            logger.error(f"获取课程列表异常: {str(e)}")
            return []
    
    async def get_assignments(self, course_id: str, class_id: str) -> List[Dict]:
        """
        获取课程作业列表
        
        Args:
            course_id: 课程ID
            class_id: 班级ID
        
        Returns:
            作业列表
        """
        try:
            logger.info("获取作业列表", course_id=course_id, class_id=class_id)
            
            await anti_detection.random_delay()
            
            # 作业列表API
            homework_url = "https://mooc1-api.chaoxing.com/job/work"
            params = {
                "courseId": course_id,
                "classId": class_id,
                "cpi": 0,
                "enc": "",
            }
            
            response = await self.client.get(
                homework_url,
                params=params,
                cookies=self.session_cookies
            )
            
            if response.status_code == 200:
                # 解析HTML获取作业信息
                soup = BeautifulSoup(response.text, 'html.parser')
                assignments = []
                
                # 查找作业项
                work_items = soup.find_all('div', class_='row')
                
                for item in work_items:
                    title_elem = item.find('h3')
                    status_elem = item.find('span', class_='status')
                    
                    if title_elem:
                        assignment = {
                            "id": item.get('data-workid', ''),
                            "title": title_elem.text.strip(),
                            "status": status_elem.text.strip() if status_elem else "未知",
                            "course_id": course_id,
                            "class_id": class_id,
                        }
                        assignments.append(assignment)
                
                logger.info(f"获取到 {len(assignments)} 个作业")
                return assignments
            else:
                logger.error(f"获取作业列表失败: {response.status_code}")
                return []
                
        except Exception as e:
            logger.error(f"获取作业列表异常: {str(e)}")
            return []
    
    async def get_assignment_detail(self, work_id: str) -> Optional[Dict]:
        """
        获取作业详情（包括附件信息）
        
        Args:
            work_id: 作业ID
        
        Returns:
            作业详情
        """
        try:
            logger.info("获取作业详情", work_id=work_id)
            
            await anti_detection.random_delay()
            
            detail_url = f"https://mooc1-api.chaoxing.com/job/myjobsdetail"
            params = {"workId": work_id, "enc": ""}
            
            response = await self.client.get(
                detail_url,
                params=params,
                cookies=self.session_cookies
            )
            
            if response.status_code == 200:
                soup = BeautifulSoup(response.text, 'html.parser')
                
                # 提取作业要求
                requirement = soup.find('div', class_='requirement')
                requirement_text = requirement.text.strip() if requirement else ""
                
                # 提取附件下载链接
                attachments = []
                attach_divs = soup.find_all('div', class_='attach')
                
                for attach in attach_divs:
                    link = attach.find('a')
                    if link:
                        attachments.append({
                            "name": link.text.strip(),
                            "url": link.get('href', ''),
                        })
                
                detail = {
                    "work_id": work_id,
                    "requirement": requirement_text,
                    "attachments": attachments,
                }
                
                logger.info(f"作业详情获取成功，附件数: {len(attachments)}")
                return detail
            else:
                logger.error(f"获取作业详情失败: {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"获取作业详情异常: {str(e)}")
            return None
    
    async def download_attachment(self, url: str, save_path: Path) -> bool:
        """
        下载作业附件
        
        Args:
            url: 附件URL
            save_path: 保存路径
        
        Returns:
            是否成功
        """
        try:
            logger.info("下载附件", url=url)
            
            await anti_detection.random_delay()
            
            # 确保URL完整
            if not url.startswith("http"):
                url = urljoin(settings.XUEXITONG_BASE_URL, url)
            
            response = await self.client.get(url, cookies=self.session_cookies)
            
            if response.status_code == 200:
                save_path.parent.mkdir(parents=True, exist_ok=True)
                save_path.write_bytes(response.content)
                
                logger.info(f"附件下载成功: {save_path}")
                return True
            else:
                logger.error(f"下载附件失败: {response.status_code}")
                return False
                
        except Exception as e:
            logger.error(f"下载附件异常: {str(e)}")
            return False
    
    async def upload_attachment(self, file_path: Path, work_id: str) -> Optional[str]:
        """
        上传作业附件
        
        Args:
            file_path: 文件路径
            work_id: 作业ID
        
        Returns:
            附件ID（objectId）
        """
        try:
            logger.info("上传附件", file_path=str(file_path))
            
            await anti_detection.random_delay()
            
            # 上传API
            upload_url = "https://pan-yz.chaoxing.com/upload"
            
            with file_path.open('rb') as f:
                files = {
                    'file': (file_path.name, f, 'application/octet-stream')
                }
                
                data = {
                    '_token': self.session_cookies.get('_token', ''),
                    'puid': self.user_info.get('uid', ''),
                }
                
                response = await self.client.post(
                    upload_url,
                    files=files,
                    data=data,
                    cookies=self.session_cookies
                )
            
            if response.status_code == 200:
                result = response.json()
                object_id = result.get('objectId', '')
                
                if object_id:
                    logger.info(f"附件上传成功: {object_id}")
                    return object_id
                else:
                    logger.error("上传返回无objectId")
                    return None
            else:
                logger.error(f"上传附件失败: {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"上传附件异常: {str(e)}")
            return None
    
    async def submit_assignment(self, work_id: str, attachment_ids: List[str], content: str = "") -> Tuple[bool, str]:
        """
        提交作业
        
        Args:
            work_id: 作业ID
            attachment_ids: 附件ID列表
            content: 文字答案内容
        
        Returns:
            (是否成功, 消息)
        """
        try:
            logger.info("提交作业", work_id=work_id)
            
            await anti_detection.random_delay()
            
            submit_url = "https://mooc1-api.chaoxing.com/job/worksubmit"
            
            data = {
                "workId": work_id,
                "description": content,
                "attachments": ",".join(attachment_ids),
                "enc": "",
            }
            
            response = await self.client.post(
                submit_url,
                data=data,
                cookies=self.session_cookies
            )
            
            if response.status_code == 200:
                result = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
                
                if result.get("status"):
                    logger.info("作业提交成功")
                    return True, "作业提交成功"
                else:
                    msg = result.get("msg", "提交失败")
                    logger.error(f"作业提交失败: {msg}")
                    return False, msg
            else:
                return False, f"提交请求失败: {response.status_code}"
                
        except Exception as e:
            logger.error(f"提交作业异常: {str(e)}")
            return False, f"提交异常: {str(e)}"


if __name__ == "__main__":
    # 测试代码
    async def test():
        async with XuexitongService() as service:
            # 测试登录
            success, msg = await service.login_with_password("12345678", "password")
            print(f"登录: {success}, {msg}")
            
            if success:
                # 测试获取课程
                courses = await service.get_courses()
                print(f"课程数: {len(courses)}")
    
    asyncio.run(test())
