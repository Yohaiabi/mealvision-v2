import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

os.environ["PRELOAD_MODEL"] = "false"

from app.deps import get_meal_service, limiter  # noqa: E402
from app.main import app  # noqa: E402
from app.schemas import Meal, MealsResponse  # noqa: E402

ASSETS = Path(__file__).parent / "assets"


class FakeMealService:
    configured = True

    def __init__(self):
        self.last_request = None

    async def generate(self, request, count=3):
        self.last_request = request
        return MealsResponse(meals=[
            Meal(
                name="Tomato Pasta",
                description="A quick pasta.",
                minutes=20,
                difficulty="easy",
                ingredients_used=list(request.ingredients),
                extra_ingredients=[],
                steps=["Boil the pasta.", "Add the sauce."],
            )
        ])


@pytest.fixture
def fake_meals():
    service = FakeMealService()
    app.dependency_overrides[get_meal_service] = lambda: service
    yield service
    app.dependency_overrides.clear()


@pytest.fixture
def client():
    limiter.enabled = False
    with TestClient(app) as test_client:
        yield test_client
