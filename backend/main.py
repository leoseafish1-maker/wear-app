from fastapi import FastAPI, File, UploadFile, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import os
import shutil
from datetime import datetime

from models import SessionLocal, User, UserPhoto, Clothing, TryOnResult, init_db
from crawler.scheduler import start_scheduler, crawl_all
from ai_tryon.api_client import TryOnAPIClient

app = FastAPI(title="AI服装推荐与虚拟试穿", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
os.makedirs("tryon_results", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/tryon_results", StaticFiles(directory="tryon_results"), name="tryon_results")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class RegisterRequest(BaseModel):
    username: str
    password: str
    height: float
    weight: float
    gender: str
    bust: float
    waist: float
    hip: float

class RegisterResponse(BaseModel):
    user_id: int
    message: str

class FeedResponse(BaseModel):
    id: int
    image_url: str
    source_url: str
    source_platform: str
    comments_summary: str
    tags: str
    created_at: datetime

class ClothingDetailResponse(BaseModel):
    id: int
    image_url: str
    source_url: str
    source_platform: str
    comments_summary: str
    tags: str
    created_at: datetime

class TryOnResponse(BaseModel):
    result_url: str

@app.post("/api/register", response_model=RegisterResponse)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.username == request.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="用户名已存在")
    
    new_user = User(
        username=request.username,
        password_hash=request.password,
        height=request.height,
        weight=request.weight,
        gender=request.gender,
        bust=request.bust,
        waist=request.waist,
        hip=request.hip
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"user_id": new_user.id, "message": "注册成功"}

@app.post("/api/upload-photos")
async def upload_photos(user_id: int, files: List[UploadFile] = File(...), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    photo_types = ["front", "side", "back", "extra1", "extra2"]
    
    for i, file in enumerate(files):
        if i >= len(photo_types):
            break
        
        file_extension = os.path.splitext(file.filename)[1]
        filename = f"{user_id}_{photo_types[i]}{file_extension}"
        file_path = os.path.join("uploads", filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        user_photo = UserPhoto(
            user_id=user_id,
            photo_path=file_path,
            photo_type=photo_types[i]
        )
        db.add(user_photo)
    
    db.commit()
    return {"message": f"成功上传 {min(len(files), len(photo_types))} 张照片"}

@app.get("/api/feed", response_model=List[FeedResponse])
def get_feed(page: int = 1, page_size: int = 20, db: Session = Depends(get_db)):
    offset = (page - 1) * page_size
    clothings = db.query(Clothing).order_by(Clothing.created_at.desc()).offset(offset).limit(page_size).all()
    return clothings

@app.get("/api/clothing/{clothing_id}", response_model=ClothingDetailResponse)
def get_clothing_detail(clothing_id: int, db: Session = Depends(get_db)):
    clothing = db.query(Clothing).filter(Clothing.id == clothing_id).first()
    if not clothing:
        raise HTTPException(status_code=404, detail="衣服不存在")
    return clothing

@app.post("/api/try-on", response_model=TryOnResponse)
def try_on(user_id: int, clothing_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    clothing = db.query(Clothing).filter(Clothing.id == clothing_id).first()
    if not clothing:
        raise HTTPException(status_code=404, detail="衣服不存在")
    
    user_photo = db.query(UserPhoto).filter(UserPhoto.user_id == user_id).first()
    user_photo_path = user_photo.photo_path if user_photo else None
    
    user_profile = {
        "height": user.height,
        "weight": user.weight,
        "gender": user.gender,
        "bust": user.bust,
        "waist": user.waist,
        "hip": user.hip
    }
    
    client = TryOnAPIClient()
    result_path = client.generate_tryon(user_photo_path, clothing.image_url, user_profile)
    
    result_url = f"/tryon_results/{os.path.basename(result_path)}"
    
    tryon_result = TryOnResult(
        user_id=user_id,
        clothing_id=clothing_id,
        result_image_url=result_url
    )
    db.add(tryon_result)
    db.commit()
    
    return {"result_url": result_url}

@app.get("/api/crawl")
def trigger_crawl():
    crawl_all()
    return {"message": "爬虫任务已触发"}

init_db()
scheduler = start_scheduler()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)