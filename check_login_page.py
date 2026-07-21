#!/usr/bin/env python3
"""检查学习通登录页面的源代码"""

import urllib.request
import re

def check_login_page():
    """获取登录页面HTML并查找密码相关的JavaScript"""
    
    login_page_url = "https://passport2.chaoxing.com/login?fid=&newversion=true&refer=https%3A%2F%2Fi.chaoxing.com"
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    }
    
    req = urllib.request.Request(login_page_url, headers=headers)
    
    try:
        response = urllib.request.urlopen(req, timeout=30)
        html = response.read().decode('utf-8')
        
        print("="*60)
        print("查找登录页面中的密码处理逻辑")
        print("="*60 + "\n")
        
        # 查找包含 password 的 script 代码
        password_patterns = [
            r'password["\']?\s*[:=]\s*[^;]+',
            r'encrypt\s*\([^)]*password[^)]*\)',
            r'base64\s*\([^)]*password[^)]*\)',
            r'md5\s*\([^)]*password[^)]*\)',
            r'rsa\s*\([^)]*password[^)]*\)',
        ]
        
        print("1. 搜索密码加密相关代码：\n")
        for pattern in password_patterns:
            matches = re.findall(pattern, html, re.IGNORECASE)
            if matches:
                print(f"   模式 '{pattern}' 匹配到：")
                for match in matches[:5]:  # 只显示前5个
                    print(f"      {match}")
                print()
        
        # 查找表单提交相关代码
        print("\n2. 搜索表单提交相关代码：\n")
        form_patterns = [
            r'\.submit\s*\([^)]*\)',
            r'ajax\s*\([^}]*password[^}]*\}',
            r'\.post\s*\([^)]*login[^)]*\)',
        ]
        
        for pattern in form_patterns:
            matches = re.findall(pattern, html, re.IGNORECASE)
            if matches:
                print(f"   模式 '{pattern}' 匹配到：")
                for match in matches[:3]:
                    print(f"      {match[:200]}...")
                print()
        
        # 查找 input 标签
        print("\n3. 搜索密码输入框：\n")
        password_inputs = re.findall(r'<input[^>]*password[^>]*>', html, re.IGNORECASE)
        for inp in password_inputs[:5]:
            print(f"   {inp}")
        
        # 保存完整HTML供分析
        with open('/Users/WebChannel/Desktop/campus/login_page.html', 'w', encoding='utf-8') as f:
            f.write(html)
        print(f"\n✓ 完整HTML已保存到: login_page.html")
        
    except Exception as e:
        print(f"获取登录页面失败: {str(e)}")

if __name__ == "__main__":
    check_login_page()
