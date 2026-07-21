"""
核心配置管理
"""
from pydantic_settings import BaseSettings
from functools import lru_cache
import os
from pathlib import Path


class Settings(BaseSettings):
    """应用配置"""
    
    # 应用配置
    APP_NAME: str = "校园智能体后端"
    APP_VERSION: str = "1.0.0"
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8000
    DEBUG: bool = True
    
    # 数据库配置
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/campus_db"
    
    # Redis配置
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # JWT配置
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # AI模型配置
    AI_MODE: str = "openai"  # local, online 或 openai
    QWEN_MODEL_PATH: str = "/Users/WebChannel/Desktop/campus/qwen/Qwen-7B-Chat"
    DASHSCOPE_API_KEY: str = ""
    
    # OpenAI API配置
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://wcnb.ai/v1"
    OPENAI_MODEL: str = "gpt-3.5-turbo"
    
    # 学习通配置
    XUEXITONG_BASE_URL: str = "https://i.chaoxing.com"
    XUEXITONG_LOGIN_URL: str = "https://passport2.chaoxing.com/login"
    
    # 防风控配置
    ENABLE_ANTI_DETECTION: bool = True
    MIN_REQUEST_DELAY: float = 1.0
    MAX_REQUEST_DELAY: float = 3.0
    
    # 文件存储配置
    DOWNLOAD_DIR: str = "downloads"
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE: int = 10485760  # 10MB
    
    # 日志配置
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/app.log"
    
    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """获取配置单例"""
    return Settings()


# 创建必要的目录
def init_directories():
    """初始化必要的目录"""
    settings = get_settings()
    base_path = Path(__file__).parent.parent
    
    dirs = [
        base_path / settings.DOWNLOAD_DIR,
        base_path / settings.UPLOAD_DIR,
        base_path / "logs",
    ]
    
    for dir_path in dirs:
        dir_path.mkdir(parents=True, exist_ok=True)


if __name__ == "__main__":
    # 测试配置
    settings = get_settings()
    print(f"App Name: {settings.APP_NAME}")
    print(f"AI Mode: {settings.AI_MODE}")
    print(f"Debug: {settings.DEBUG}")
