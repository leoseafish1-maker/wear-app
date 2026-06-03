from apscheduler.schedulers.background import BackgroundScheduler
from .vogue import crawl_vogue
from .xiaohongshu import crawl_xiaohongshu
from .weibo import crawl_weibo
from ..models import SessionLocal, Clothing
from datetime import datetime
import time
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('crawler.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

def save_to_db(items):
    db = SessionLocal()
    saved_count = 0
    skipped_count = 0
    
    for item in items:
        try:
            existing = db.query(Clothing).filter(Clothing.image_url == item["image_url"]).first()
            if not existing:
                clothing = Clothing(
                    image_url=item["image_url"],
                    source_url=item["source_url"],
                    source_platform=item["source_platform"],
                    comments_summary=item["comments_summary"],
                    tags=item["tags"],
                    created_at=datetime.utcnow()
                )
                db.add(clothing)
                saved_count += 1
            else:
                skipped_count += 1
        except Exception as e:
            logger.error(f"Error saving item: {e}")
    
    db.commit()
    db.close()
    return saved_count, skipped_count

def crawl_all():
    logger.info(f"开始爬虫任务: {datetime.now()}")
    
    try:
        vogue_data = crawl_vogue()
        logger.info(f"Vogue 爬取到 {len(vogue_data)} 条数据")
        vogue_saved, vogue_skipped = save_to_db(vogue_data)
        logger.info(f"Vogue 保存了 {vogue_saved} 条新数据，跳过 {vogue_skipped} 条重复数据")
        
        time.sleep(5)
        
        xiaohongshu_data = crawl_xiaohongshu()
        logger.info(f"小红书 爬取到 {len(xiaohongshu_data)} 条数据")
        xiaohongshu_saved, xiaohongshu_skipped = save_to_db(xiaohongshu_data)
        logger.info(f"小红书 保存了 {xiaohongshu_saved} 条新数据，跳过 {xiaohongshu_skipped} 条重复数据")
        
        time.sleep(5)
        
        weibo_data = crawl_weibo()
        logger.info(f"微博 爬取到 {len(weibo_data)} 条数据")
        weibo_saved, weibo_skipped = save_to_db(weibo_data)
        logger.info(f"微博 保存了 {weibo_saved} 条新数据，跳过 {weibo_skipped} 条重复数据")
        
        logger.info(f"爬虫任务完成: {datetime.now()}")
        
    except Exception as e:
        logger.error(f"爬虫任务失败: {e}")

def start_scheduler():
    try:
        scheduler = BackgroundScheduler(timezone='Asia/Shanghai')
        scheduler.add_job(crawl_all, "cron", hour=8, minute=0)
        scheduler.start()
        logger.info("定时爬虫任务已启动，每天早上8点执行")
        return scheduler
    except Exception as e:
        logger.error(f"启动定时任务失败: {e}")
        return None

if __name__ == "__main__":
    crawl_all()