"""
防风控检测服务
模拟真实用户行为，避免被学习通检测为爬虫
"""
import asyncio
import random
from typing import Dict, Optional
from fake_useragent import UserAgent
from utils.logger import get_logger
from core.config import get_settings

logger = get_logger(__name__)
settings = get_settings()


class AntiDetectionService:
    """防风控服务"""
    
    def __init__(self):
        self.ua = UserAgent()
        self.request_count = 0
        self.last_request_time = 0
        
    def get_random_headers(self) -> Dict[str, str]:
        """生成随机请求头"""
        return {
            "User-Agent": self.ua.random,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Accept-Encoding": "gzip, deflate, br",
            "Connection": "keep-alive",
            "Upgrade-Insecure-Requests": "1",
            "Sec-Fetch-Dest": "document",
            "Sec-Fetch-Mode": "navigate",
            "Sec-Fetch-Site": "none",
            "Cache-Control": "max-age=0",
        }
    
    async def random_delay(self, min_delay: Optional[float] = None, max_delay: Optional[float] = None):
        """随机延迟，模拟人工操作"""
        if not settings.ENABLE_ANTI_DETECTION:
            return
        
        min_delay = min_delay or settings.MIN_REQUEST_DELAY
        max_delay = max_delay or settings.MAX_REQUEST_DELAY
        
        delay = random.uniform(min_delay, max_delay)
        logger.info(f"防风控延迟: {delay:.2f}秒")
        await asyncio.sleep(delay)
    
    async def simulate_human_behavior(self):
        """模拟人类浏览行为"""
        if not settings.ENABLE_ANTI_DETECTION:
            return
        
        # 随机停顿，模拟阅读时间
        reading_time = random.uniform(0.5, 2.0)
        await asyncio.sleep(reading_time)
        
        # 随机小幅度移动（可选，用于未来扩展）
        self.request_count += 1
        
        # 每10个请求后增加额外延迟
        if self.request_count % 10 == 0:
            logger.info("达到请求阈值，增加额外延迟")
            await asyncio.sleep(random.uniform(3, 5))
    
    def get_mobile_headers(self) -> Dict[str, str]:
        """生成移动端请求头（部分接口需要）"""
        return {
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 com.chaoxing.mobile/ChaoXingStudy_3_5.2.4_android_phone_734_74 (@Kalimdor)_4a6f36e7bb2b4cd0a49c02f58384b0ce",
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Content-Type": "application/x-www-form-urlencoded",
            "X-Requested-With": "XMLHttpRequest",
        }
    
    def should_retry(self, status_code: int) -> bool:
        """判断是否应该重试"""
        # 429: Too Many Requests, 503: Service Unavailable
        return status_code in [429, 503]
    
    async def exponential_backoff(self, attempt: int, max_delay: float = 60.0):
        """指数退避重试策略"""
        delay = min(2 ** attempt + random.uniform(0, 1), max_delay)
        logger.warning(f"请求失败，等待 {delay:.2f}秒 后重试（第{attempt}次）")
        await asyncio.sleep(delay)


# 全局单例
anti_detection = AntiDetectionService()


if __name__ == "__main__":
    # 测试
    import asyncio
    
    async def test():
        service = AntiDetectionService()
        
        print("测试随机请求头:")
        headers = service.get_random_headers()
        print(headers["User-Agent"])
        
        print("\n测试随机延迟:")
        await service.random_delay()
        
        print("\n测试模拟人类行为:")
        await service.simulate_human_behavior()
    
    asyncio.run(test())
