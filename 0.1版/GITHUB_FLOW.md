# GitHub 协作流程

目标：让三个人都能安全修改代码并上传到 `dev` 分支。

## 第一次拉代码

```powershell
git clone -b dev https://github.com/R-99724/campus.git
cd campus
```

## 每次开始工作前

```powershell
git checkout dev
git pull origin dev
git checkout -b feat/your-task-name
```

分支命名建议：

```text
feat/xuexitong-login
feat/assignment-query
feat/ai-draft
fix/cors-localhost
docs/0.1-runbook
```

## 提交代码

```powershell
git status
git add .
git commit -m "feat: add assignment query workflow"
git push origin feat/your-task-name
```

## 合并规则

- 不要直接往 `main` 提交。
- 日常开发先进入 `dev`。
- 重要功能必须经过至少一个人 review。
- `.env`、真实账号、Cookie、Token、API Key 不能提交。
- 代码能启动后再发起合并。

## Commit 信息建议

```text
docs: add 0.1 runbook
feat: add xuexitong login workflow
feat: add assignment query workflow
feat: add ai draft generation
fix: allow 127.0.0.1 frontend cors
chore: pin conda setup commands
```

## 每次 PR 必须说明

- 改了什么。
- 怎么启动。
- 怎么测试。
- 是否涉及真实提交。
- 是否修改 `.env.example`。
- 是否有安全风险。
