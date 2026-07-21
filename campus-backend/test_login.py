"""
测试学习通真实登录流程
"""
import httpx
import asyncio
from bs4 import BeautifulSoup
import json

async def test_login_flow():
    """测试学习通登录流程"""
    
    async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
        
        print("=" * 60)
        print("步骤1: 访问登录页面")
        print("=" * 60)
        
        # 访问登录页面
        login_page_url = "https://passport2.chaoxing.com/login?fid=&newversion=true&refer=https%3A%2F%2Fi.chaoxing.com"
        
        response = await client.get(login_page_url)
        print(f"状态码: {response.status_code}")
        print(f"URL: {response.url}")
        print(f"Cookies: {dict(response.cookies)}")
        
        # 解析页面，查找登录表单
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 查找登录表单
        form = soup.find('form', {'id': 'formLogin'}) or soup.find('form')
        if form:
            print(f"\n找到登录表单: {form.get('action')}")
            print(f"表单方法: {form.get('method')}")
            
            # 查找所有input字段
            inputs = form.find_all('input')
            print(f"\n表单字段:")
            for inp in inputs:
                name = inp.get('name')
                input_type = inp.get('type')
                value = inp.get('value', '')
                print(f"  - {name} ({input_type}): {value}")
        
        print("\n" + "=" * 60)
        print("步骤2: 查找登录API")
        print("=" * 60)
        
        # 查找页面中的JavaScript，寻找登录API
        scripts = soup.find_all('script')
        for script in scripts:
            if script.string and ('login' in script.string.lower() or 'ajax' in script.string.lower()):
                # 查找可能的API URL
                import re
                urls = re.findall(r'["\']([^"\']*(?:login|cas)[^"\']*)["\']', script.string)
                if urls:
                    print(f"可能的API URL:")
                    for url in set(urls):
                        if 'http' in url or url.startswith('/'):
                            print(f"  - {url}")

if __name__ == "__main__":
    asyncio.run(test_login_flow())
