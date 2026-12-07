"""Shared singletons, exposed as FastAPI dependencies so tests can override them."""

from functools import lru_cache

from slowapi import Limiter
from slowapi.util import get_remote_address

from app.config import get_settings
from app.services.detector import Detector
from app.services.images import ImageService
from app.services.meals import MealService

# Per-client-IP limits. Behind a reverse proxy run uvicorn with --proxy-headers.
limiter = Limiter(key_func=get_remote_address)


@lru_cache
def get_detector() -> Detector:
    s = get_settings()
    return Detector(s.yolo_weights, s.yolo_confidence, s.torch_threads)


@lru_cache
def get_meal_service() -> MealService:
    s = get_settings()
    return MealService(s.gemini_api_key, s.gemini_model)


@lru_cache
def get_image_service() -> ImageService:
    s = get_settings()
    return ImageService(s.cloudflare_account_id, s.cloudflare_api_token, s.image_model)
