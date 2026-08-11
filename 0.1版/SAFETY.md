# 0.1 版安全规则

0.1 版可以跑真实学习通链路，但必须把安全边界写清楚。

## 禁止提交到 GitHub 的内容

- 学习通账号
- 密码
- 短信验证码
- Cookie
- Token
- 外部 AI API Key
- 作业原文中的个人隐私信息
- 题库中未经授权的数据

## 默认禁止真实提交

`.env` 默认值必须是：

```env
ENABLE_REAL_SUBMIT=false
```

代码里涉及真实提交作业的地方必须检查这个开关。建议逻辑：

```python
if not settings.ENABLE_REAL_SUBMIT:
    return False, "当前为测试模式，已禁止真实提交"
```

## 人工确认

AI 生成内容只能作为草稿。真实提交前必须：

1. 页面展示答案。
2. 用户人工检查。
3. 用户点击确认。
4. 后端再次检查 `ENABLE_REAL_SUBMIT=true`。

## 日志脱敏

日志中只能出现脱敏信息，例如：

```text
account=138****
uid=***
session_id=短 ID
```

不能打印：

```text
password
cookie
token
authorization
api_key
```

## 测试账号

请使用授权测试账号。第一次端到端提交不要使用重要正式作业。

## 接口频率

不要高频请求学习通接口。保留随机延迟和重试限制，避免触发风控。
