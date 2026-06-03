import requests
from bs4 import BeautifulSoup
import time
import random

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Firefox/121.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Firefox/121.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edge/120.0.0.0"
]

def get_random_user_agent():
    return random.choice(USER_AGENTS)

def crawl_vogue():
    base_url = "https://www.vogue.com"
    tryon_url = f"{base_url}/topic/runway"
    
    headers = {
        "User-Agent": get_random_user_agent(),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1"
    }
    
    try:
        response = requests.get(tryon_url, headers=headers, timeout=30)
        response.raise_for_status()
        
        time.sleep(random.uniform(1, 3))
        
        soup = BeautifulSoup(response.text, "html.parser")
        articles = soup.find_all("article", class_="CardComponent")
        
        results = []
        for article in articles:
            try:
                image_tag = article.find("img")
                link_tag = article.find("a")
                
                if image_tag and link_tag:
                    image_url = image_tag.get("src") or image_tag.get("data-src") or image_tag.get("data-lazy-src")
                    article_url = link_tag.get("href")
                    
                    if not article_url.startswith("http"):
                        article_url = base_url + article_url
                    
                    if image_url and article_url and "http" in image_url:
                        results.append({
                            "image_url": image_url,
                            "source_url": article_url,
                            "source_platform": "Vogue",
                            "comments_summary": "时尚秀场款式",
                            "tags": "秀场,时尚"
                        })
            except Exception as e:
                print(f"Error parsing article: {e}")
        
        return results
    except Exception as e:
        print(f"Vogue crawl error: {e}")
        return []

if __name__ == "__main__":
    data = crawl_vogue()
    print(f"Found {len(data)} items from Vogue")