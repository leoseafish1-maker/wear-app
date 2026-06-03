import requests
from bs4 import BeautifulSoup
import re
import time
import random

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Firefox/121.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
]

def get_random_user_agent():
    return random.choice(USER_AGENTS)

def crawl_weibo():
    base_url = "https://s.weibo.com"
    super_topic_url = f"{base_url}/supertopic/397292"
    
    headers = {
        "User-Agent": get_random_user_agent(),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive"
    }
    
    results = []
    try:
        response = requests.get(super_topic_url, headers=headers, timeout=30)
        response.raise_for_status()
        
        time.sleep(random.uniform(1, 3))
        
        soup = BeautifulSoup(response.text, "html.parser")
        cards = soup.find_all("div", class_="card")
        
        for card in cards:
            try:
                img_tag = card.find("img", class_="large")
                if img_tag:
                    image_url = img_tag.get("src")
                    if image_url and "http" in image_url:
                        a_tag = card.find("a", class_="title")
                        source_url = base_url + a_tag.get("href") if a_tag else super_topic_url
                        
                        content = card.find("p", class_="txt")
                        content_text = content.get_text(strip=True) if content else ""
                        
                        tags = []
                        if "显瘦" in content_text:
                            tags.append("显瘦")
                        if "好看" in content_text:
                            tags.append("好看")
                        if "百搭" in content_text:
                            tags.append("百搭")
                        if "显高" in content_text:
                            tags.append("显高")
                        
                        results.append({
                            "image_url": image_url,
                            "source_url": source_url,
                            "source_platform": "微博",
                            "comments_summary": content_text[:100] if content_text else "暂无评论",
                            "tags": ",".join(tags) if tags else "穿搭"
                        })
                        
                        time.sleep(random.uniform(0.3, 0.8))
            except Exception as e:
                print(f"Error parsing card: {e}")
        
    except Exception as e:
        print(f"微博爬虫错误: {e}")
    
    return results

if __name__ == "__main__":
    data = crawl_weibo()
    print(f"Found {len(data)} items from 微博")