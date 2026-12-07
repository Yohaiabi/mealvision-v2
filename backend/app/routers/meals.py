from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from fastapi.concurrency import run_in_threadpool

from app.deps import get_image_service, get_meal_service, limiter
from app.schemas import MealName, MealsRequest, MealsResponse
from app.services.images import ImageService, ImageServiceUnavailable
from app.services.meals import (
    MealRateLimited,
    MealService,
    MealServiceUnavailable,
    NoEdibleIngredients,
)

router = APIRouter(prefix="/api", tags=["meals"])


@router.post("/meals", response_model=MealsResponse)
@limiter.limit("10/minute")
async def generate_meals(
    request: Request,
    body: MealsRequest,
    service: MealService = Depends(get_meal_service),
):
    """Suggest meals for a list of ingredients. Photos are fetched separately."""
    try:
        return await service.generate(body)
    except NoEdibleIngredients as exc:
        raise HTTPException(
            422, "Nothing on the list looks like food. Add an ingredient you can cook with."
        ) from exc
    except MealRateLimited as exc:
        raise HTTPException(
            429, "Too many recipe requests right now. Please try again in a minute."
        ) from exc
    except MealServiceUnavailable as exc:
        raise HTTPException(503, str(exc)) from exc


@router.get("/meal-image", responses={200: {"content": {"image/jpeg": {}}}})
@limiter.limit("20/minute")
async def meal_image(
    request: Request,
    name: Annotated[MealName, Query(description="Meal name to illustrate")],
    service: ImageService = Depends(get_image_service),
):
    """Generate a photo for a meal. Usable directly as an <img> source."""
    try:
        data = await run_in_threadpool(service.generate, name)
    except ImageServiceUnavailable as exc:
        raise HTTPException(503, str(exc)) from exc
    return Response(
        data, media_type="image/jpeg", headers={"Cache-Control": "public, max-age=86400"}
    )
