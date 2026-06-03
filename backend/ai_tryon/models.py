from pydantic import BaseModel, HttpUrl
from typing import Optional, Dict, Any

class TryOnRequest(BaseModel):
    user_photo_url: Optional[HttpUrl] = None
    clothing_image_url: HttpUrl
    user_profile: Optional[Dict[str, Any]] = None
    model: str = "replicate"

class TryOnResponse(BaseModel):
    success: bool
    image_url: Optional[str] = None
    error: Optional[str] = None
    model_used: Optional[str] = None
    credits_used: Optional[float] = None

class ModelInfo(BaseModel):
    name: str
    provider: str
    description: str
    cost_per_image: float
    max_image_size: str
    features: list[str]

class AvailableModelsResponse(BaseModel):
    models: list[ModelInfo]