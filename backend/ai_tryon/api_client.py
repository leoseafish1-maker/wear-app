import os
import time
import requests
import replicate
from typing import Optional, Dict, Any
from .models import TryOnResponse, ModelInfo, AvailableModelsResponse

class TryOnAPIClient:
    def __init__(self):
        self.replicate_api_token = os.getenv("REPLICATE_API_TOKEN")
        self.fal_api_key = os.getenv("FAL_API_KEY")
        
        if self.replicate_api_token:
            replicate.Client(api_token=self.replicate_api_token)
        
        self.models = {
            "replicate-magic-wan": {
                "name": "Magic WAN",
                "provider": "Replicate",
                "model": "rupaia/magic-wan",
                "version": "7a76a62e1098a4a1d92b5463c06494e16f988f6f76c44be602d130975b1c4d57",
                "cost_per_image": 0.02,
                "description": "High quality virtual try-on with Magic WAN"
            },
            "replicate-sdxl": {
                "name": "Stable Diffusion XL",
                "provider": "Replicate",
                "model": "stability-ai/sdxl",
                "version": "39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
                "cost_per_image": 0.01,
                "description": "Stable Diffusion XL for general image generation"
            },
            "replicate-tryon": {
                "name": "Virtual Try-On",
                "provider": "Replicate",
                "model": "daanelson/virtual-try-on",
                "version": "latest",
                "cost_per_image": 0.03,
                "description": "Specialized virtual try-on model"
            }
        }
    
    def get_available_models(self) -> AvailableModelsResponse:
        model_list = []
        for key, info in self.models.items():
            model_list.append(ModelInfo(
                name=info["name"],
                provider=info["provider"],
                description=info["description"],
                cost_per_image=info["cost_per_image"],
                max_image_size="1024x1024",
                features=["virtual-tryon", "high-quality"]
            ))
        return AvailableModelsResponse(models=model_list)
    
    def generate_tryon(self, user_photo_path: Optional[str], clothing_image_url: str, 
                      user_profile: Optional[Dict[str, Any]] = None,
                      model_name: str = "replicate-magic-wan") -> TryOnResponse:
        
        if not self.replicate_api_token:
            return self._generate_mock_response()
        
        model_info = self.models.get(model_name)
        if not model_info:
            model_info = self.models["replicate-magic-wan"]
        
        max_retries = 3
        retry_delay = 5
        
        for attempt in range(max_retries):
            try:
                return self._call_replicate_api(model_info, clothing_image_url, user_profile)
            except Exception as e:
                if attempt < max_retries - 1:
                    time.sleep(retry_delay * (attempt + 1))
                    continue
                return TryOnResponse(
                    success=False,
                    error=f"API调用失败: {str(e)}",
                    model_used=model_info["name"]
                )
    
    def _call_replicate_api(self, model_info: Dict[str, Any], clothing_image_url: str,
                           user_profile: Optional[Dict[str, Any]]) -> TryOnResponse:
        model_name = model_info["model"]
        version = model_info["version"]
        
        gender = user_profile.get("gender", "female") if user_profile else "female"
        prompt = self._build_prompt(user_profile)
        
        input_params = {
            "image": clothing_image_url,
            "prompt": prompt,
            "negative_prompt": "ugly, blurry, low quality, distorted, unrealistic",
            "width": 512,
            "height": 768
        }
        
        try:
            output = replicate.run(
                f"{model_name}:{version}",
                input=input_params
            )
            
            if isinstance(output, list) and len(output) > 0:
                image_url = output[-1]
                return TryOnResponse(
                    success=True,
                    image_url=image_url,
                    model_used=model_info["name"],
                    credits_used=model_info["cost_per_image"]
                )
            elif isinstance(output, dict) and "image" in output:
                return TryOnResponse(
                    success=True,
                    image_url=output["image"],
                    model_used=model_info["name"],
                    credits_used=model_info["cost_per_image"]
                )
            else:
                return TryOnResponse(
                    success=False,
                    error="API返回格式异常",
                    model_used=model_info["name"]
                )
        except replicate.exceptions.ModelError as e:
            return TryOnResponse(
                success=False,
                error=f"模型执行错误: {str(e)}",
                model_used=model_info["name"]
            )
        except replicate.exceptions.AuthenticationError:
            return TryOnResponse(
                success=False,
                error="API Token无效",
                model_used=model_info["name"]
            )
    
    def _build_prompt(self, user_profile: Optional[Dict[str, Any]]) -> str:
        base_prompt = "A beautiful fashion photo of a person wearing stylish clothing"
        
        if user_profile:
            gender = user_profile.get("gender", "female")
            height = user_profile.get("height", 165)
            weight = user_profile.get("weight", 55)
            
            gender_desc = "woman" if gender == "female" else "man"
            body_type = "slim" if weight < 60 else "athletic" if weight < 80 else "curvy"
            
            base_prompt = f"A beautiful fashion photo of a {body_type} {gender_desc} standing, wearing stylish modern clothing, full body shot, professional fashion photography, high quality, detailed, realistic, beautiful lighting"
        
        return base_prompt
    
    def _generate_mock_response(self) -> TryOnResponse:
        from .mock import generate_mock_tryon_image
        mock_path = generate_mock_tryon_image(1, 1)
        return TryOnResponse(
            success=True,
            image_url=f"/tryon_results/{os.path.basename(mock_path)}",
            model_used="Mock (无API Token)",
            credits_used=0.0
        )

if __name__ == "__main__":
    client = TryOnAPIClient()
    print("Available Models:", client.get_available_models().dict())
    
    result = client.generate_tryon(
        user_photo_path=None,
        clothing_image_url="https://example.com/clothing.jpg",
        user_profile={"gender": "female", "height": 165, "weight": 55}
    )
    print("TryOn Result:", result.dict())