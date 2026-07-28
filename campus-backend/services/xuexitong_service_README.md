# XuexitongService 使用说明

`xuexitong_service.py` 是学习通自动化服务模块，提供登录、课程拉取、作业列表获取、作业详情解析、附件下载、附件上传和作业提交等能力。该模块基于异步 HTTP 客户端实现，适合作为后端服务中的业务组件调用。

## 功能概览

- 账号密码登录学习通
- 手机验证码发送与验证码登录
- 获取当前账号课程列表
- 获取课程作业列表
- 获取作业详情和附件信息
- 下载作业附件
- 上传作业附件
- 提交作业内容和附件

## 运行环境

该文件不是独立脚本，运行时依赖项目内的以下模块：

```text
core/config.py
utils/logger.py
services/anti_detection.py
```

同时需要安装相关第三方依赖：

```bash
pip install httpx beautifulsoup4 pycryptodome pydantic-settings structlog fake-useragent python-dotenv
```

如果使用项目完整依赖，可以在 `campus-backend` 目录执行：

```bash
pip install -r requirements.txt
```

## 配置项

服务通过 `core.config.get_settings()` 读取配置，和学习通相关的主要配置如下：

```env
XUEXITONG_BASE_URL=https://i.chaoxing.com
XUEXITONG_LOGIN_URL=https://passport2.chaoxing.com/login
ENABLE_ANTI_DETECTION=true
MIN_REQUEST_DELAY=1.0
MAX_REQUEST_DELAY=3.0
```

`ENABLE_ANTI_DETECTION` 开启后，请求之间会增加随机延迟，并使用 `services.anti_detection` 生成随机请求头。

## 基本用法

推荐使用异步上下文管理器创建服务实例，确保 HTTP client 能正确关闭。

```python
import asyncio
from services.xuexitong_service import XuexitongService


async def main():
    async with XuexitongService() as service:
        success, message = await service.login_with_password(
            account="your_account",
            password="your_password",
            fid=""
        )

        if not success:
            print(f"登录失败: {message}")
            return

        courses = await service.get_courses()
        print(courses)


asyncio.run(main())
```

## 账号密码登录

```python
success, message = await service.login_with_password(
    account="your_account",
    password="your_password",
    fid=""
)
```

返回值：

```python
(True, "登录成功")
(False, "错误信息")
```

登录成功后，服务会保存：

- `service.session_cookies`
- `service.user_info`

后续课程、作业、附件相关接口依赖登录后的 cookie。

## 验证码登录

先发送验证码：

```python
success, message = await service.send_sms_code("13800000000")
```

再使用验证码登录：

```python
success, message = await service.login_with_sms(
    phone="13800000000",
    code="123456",
    fid=""
)
```

## 获取课程列表

```python
courses = await service.get_courses()
```

返回示例：

```python
[
    {
        "id": "course_id",
        "courseId": "course_id",
        "classId": "class_id",
        "cpi": "person_id",
        "name": "课程名称",
        "teacherName": "教师名称"
    }
]
```

注意：课程解析依赖学习通页面 HTML 结构。如果学习通页面改版，可能会返回空列表。

## 获取作业列表

```python
assignments = await service.get_assignments(
    course_id="course_id",
    class_id="class_id"
)
```

返回示例：

```python
[
    {
        "id": "work_id",
        "title": "作业标题",
        "status": "作业状态",
        "course_id": "course_id",
        "class_id": "class_id"
    }
]
```

## 获取作业详情

```python
detail = await service.get_assignment_detail(work_id="work_id")
```

返回示例：

```python
{
    "work_id": "work_id",
    "requirement": "作业要求",
    "attachments": [
        {
            "name": "附件名称",
            "url": "附件下载地址"
        }
    ]
}
```

## 下载附件

```python
from pathlib import Path

success = await service.download_attachment(
    url="attachment_url",
    save_path=Path("downloads/file.docx")
)
```

如果传入的是相对 URL，服务会使用 `XUEXITONG_BASE_URL` 拼接为完整地址。

## 上传附件

```python
from pathlib import Path

object_id = await service.upload_attachment(
    file_path=Path("answers/answer.docx"),
    work_id="work_id"
)
```

上传成功后返回学习通网盘的 `objectId`。上传失败返回 `None`。

## 提交作业

```python
success, message = await service.submit_assignment(
    work_id="work_id",
    attachment_ids=["object_id"],
    content="作业文字内容"
)
```

返回值：

```python
(True, "作业提交成功")
(False, "错误信息")
```

## 调试建议

可以直接运行该文件做基础链路测试：

```bash
PYTHONPATH=. python services/xuexitong_service.py
```

Windows PowerShell：

```powershell
$env:PYTHONPATH="."
python services/xuexitong_service.py
```

文件底部的测试代码使用示例账号密码，通常会返回登录失败。该测试只能证明登录请求链路可达，不能证明真实账号登录、课程解析和作业提交完整可用。

## 已知注意事项

- 登录失败时，学习通可能返回 `msg2` 字段，当前实现主要读取 `msg`，可能导致错误提示不完整。
- 登录 cookie 合并顺序需要谨慎，旧 cookie 不应覆盖登录接口返回的新 cookie。
- `get_assignments()` 当前没有接收课程中的 `cpi` 参数，部分课程可能因此获取不到作业。
- 课程、作业和附件解析依赖学习通 HTML 结构，页面改版会影响解析结果。
- 上传和提交作业接口参数较敏感，真实可用性需要使用真实账号和具体作业场景验证。
- 请勿在日志、提交记录或配置文件中保存真实账号、密码、验证码、cookie 或 token。

## 安全说明

该模块会访问真实学习通接口。使用前请确认行为符合学校、课程平台和相关系统的使用规范。建议仅在授权范围内进行测试和使用。
