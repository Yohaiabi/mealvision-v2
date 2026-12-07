import time

from fastapi import APIRouter, Depends, Request, Response
from fastapi.concurrency import run_in_threadpool
from PIL import Image

from app.deps import get_detector, get_image_service, get_meal_service, limiter
from app.services.detector import Detector
from app.services.images import ImageService
from app.services.meals import MealService

router = APIRouter(tags=["health"])

_DEEP_TTL_SECONDS = 600
_deep_cache: dict = {"at": 0.0, "body": None}


@router.get("/health")
async def health(
    detector: Detector = Depends(get_detector),
    meals: MealService = Depends(get_meal_service),
    images: ImageService = Depends(get_image_service),
):
    """Liveness probe. Cheap: no inference and no external calls."""
    return {
        "status": "ok",
        "detector_loaded": detector.loaded,
        "recipes_configured": meals.configured,
        "images_configured": images.configured,
    }


@router.get("/health/deep")
@limiter.limit("6/minute")
async def deep_health(
    request: Request,
    response: Response,
    detector: Detector = Depends(get_detector),
    meals: MealService = Depends(get_meal_service),
    images: ImageService = Depends(get_image_service),
):
    """Runs real inference and checks the recipe API key. Cached for 10 minutes."""
    now = time.monotonic()
    if _deep_cache["body"] is None or now - _deep_cache["at"] > _DEEP_TTL_SECONDS:
        try:
            await run_in_threadpool(detector.detect, Image.new("RGB", (640, 640), "white"))
            detector_ok = True
        except Exception:  # noqa: BLE001 - any failure means unhealthy
            detector_ok = False
        checks = {
            "detector": detector_ok,
            "recipes": await meals.check(),
            "images": images.configured,
        }
        _deep_cache.update(at=now, body={
            "status": "ok" if all(checks.values()) else "degraded",
            "checks": checks,
        })

    body = _deep_cache["body"]
    if body["status"] != "ok":
        response.status_code = 503
    return body
