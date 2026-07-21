#!/bin/bash

# 校园智能体后端启动脚本

echo "=========================================="
echo "  校园智能体后端服务启动"
echo "=========================================="

# 检查conda环境
if ! command -v conda &> /dev/null; then
    echo "错误: 未找到conda命令"
    exit 1
fi

# 激活conda test环境
echo "激活conda test环境..."
source activate test

# 检查.env文件
if [ ! -f .env ]; then
    echo "警告: .env文件不存在，从模板复制..."
    cp .env.example .env
    echo "请编辑 .env 文件配置必要参数（如DASHSCOPE_API_KEY）"
    exit 1
fi

# 创建必要的目录
echo "创建必要的目录..."
mkdir -p downloads uploads logs

# 检查依赖
echo "检查依赖..."
python -c "import fastapi" 2>/dev/null || {
    echo "依赖未安装，正在安装..."
    pip install -r requirements.txt
}

# 启动服务
echo ""
echo "启动服务..."
echo "访问 http://localhost:8000/docs 查看API文档"
echo "按 Ctrl+C 停止服务"
echo ""

python main.py
