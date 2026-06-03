from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, LargeBinary, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./clothing.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)
    height = Column(Float)
    weight = Column(Float)
    gender = Column(String)
    bust = Column(Float)
    waist = Column(Float)
    hip = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

class UserPhoto(Base):
    __tablename__ = "user_photos"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    photo_path = Column(String)
    photo_type = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class Clothing(Base):
    __tablename__ = "clothing"
    
    id = Column(Integer, primary_key=True, index=True)
    image_url = Column(String, unique=True, index=True)
    source_url = Column(String)
    source_platform = Column(String)
    comments_summary = Column(Text)
    tags = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class TryOnResult(Base):
    __tablename__ = "tryon_results"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    clothing_id = Column(Integer)
    result_image_url = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)