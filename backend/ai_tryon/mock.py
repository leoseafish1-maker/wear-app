import os
from PIL import Image, ImageDraw, ImageFont
from datetime import datetime
import random

def generate_mock_tryon_image(user_id, clothing_id):
    """
    生成虚拟试穿的mock图片
    添加"【待接入真实AI模型】"水印
    """
    output_dir = "tryon_results"
    os.makedirs(output_dir, exist_ok=True)
    
    width, height = 512, 768
    image = Image.new("RGB", (width, height), color="#f5f5f5")
    
    draw = ImageDraw.Draw(image)
    
    try:
        font = ImageFont.truetype("arial.ttf", 24)
    except:
        font = ImageFont.load_default()
    
    draw.rectangle([50, 50, width-50, height-150], fill="#ffffff", outline="#ddd", width=2)
    
    clothing_styles = ["连衣裙", "衬衫", "牛仔裤", "外套", "T恤", "短裙"]
    style = random.choice(clothing_styles)
    
    text_color = "#333333"
    draw.text((width//2 - 60, height//2 - 50), f"试穿效果", font=font, fill=text_color)
    draw.text((width//2 - 80, height//2), f"款式: {style}", font=font, fill=text_color)
    draw.text((width//2 - 100, height//2 + 50), f"用户ID: {user_id}", font=font, fill=text_color)
    draw.text((width//2 - 100, height//2 + 100), f"衣服ID: {clothing_id}", font=font, fill=text_color)
    
    watermark_font = ImageFont.truetype("arial.ttf", 32) if "arial.ttf" in locals() else ImageFont.load_default()
    draw.text((width//2 - 120, height - 100), "【待接入真实AI模型】", font=watermark_font, fill="#ff6b6b")
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"tryon_{user_id}_{clothing_id}_{timestamp}.png"
    filepath = os.path.join(output_dir, filename)
    image.save(filepath)
    
    return filepath