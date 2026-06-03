import requests
from bs4 import BeautifulSoup
import json
import time
import random
import os

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Firefox/121.0"
]

def get_random_user_agent():
    return random.choice(USER_AGENTS)

def crawl_xiaohongshu():
    base_url = "https://www.xiaohongshu.com"
    search_url = "https://www.xiaohongshu.com/api/sns/web/v1/search/notes"
    
    cookie = os.getenv("XIAOHONGSHU_COOKIE", "")
    
    headers = {
        "User-Agent": get_random_user_agent(),
        "Cookie": cookie,
        "Referer": "https://www.xiaohongshu.com/",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "X-Requested-With": "XMLHttpRequest"
    }
    
    params = {
        "keyword": "穿搭",
        "page": 1,
        "page_size": 20,
        "sort": "hot"
    }
    
    results = []
    
    if not cookie or cookie == "YOUR_COOKIE_HERE":
        print("小红书Cookie未配置，跳过爬取")
        return results
    
    try:
        response = requests.get(search_url, headers=headers, params=params, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            if data.get("data"):
                for note in data["data"].get("notes", []):
                    try:
                        image_url = note.get("cover", {}).get("url")
                        note_id = note.get("id")
                        source_url = f"{base_url}/explore/{note_id}"
                        title = note.get("title", "")
                        desc = note.get("desc", "")
                        likes = note.get("like_count", 0)
                        comments = note.get("comment_count", 0)
                        
                        if likes > 1000 and comments > 100:
                            tags = []
                            if "显瘦" in desc or "显瘦" in title:
                                tags.append("显瘦")
                            if "版型" in desc or "版型" in title:
                                tags.append("版型好")
                            if "显白" in desc or "显白" in title:
                                tags.append("显白")
                            if "百搭" in desc or "百搭" in title:
                                tags.append("百搭")
                            
                            if image_url and "http" in image_url:
                                results.append({
                                    "image_url": image_url,
                                    "source_url": source_url,
                                    "source_platform": "小红书",
                                    "comments_summary": desc[:100] if desc else "暂无评论",
                                    "tags": ",".join(tags) if tags else "穿搭"
                                })
                                
                        time.sleep(random.uniform(0.5, 1.5))
                    except Exception as e:
                        print(f"Error parsing note: {e}")
        else:
            print(f"小红书请求失败，状态码: {response.status_code}")
            print("提示：请配置正确的Cookie后再试")
    except Exception as e:
        print(f"小红书爬虫错误: {e}")
    
    return results

if __name__ == "__main__":
    data = crawl_xiaohongshu()
    print(f"Found {len(data)} items from 小红书")