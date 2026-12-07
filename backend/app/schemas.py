from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, EmailStr, Field


def _plain_text(value: str) -> str:
    """Allow only letters, spaces and a few separators.

    Ingredient and meal names end up inside an LLM prompt, so anything that
    could carry instructions (punctuation, digits, newlines) is rejected.
    """
    cleaned = " ".join(value.split())
    if not cleaned:
        raise ValueError("must not be empty")
    if not all(ch.isalpha() or ch in " -'&" for ch in cleaned):
        raise ValueError("may contain only letters, spaces, hyphens and apostrophes")
    return cleaned


IngredientName = Annotated[str, Field(max_length=40), AfterValidator(_plain_text)]
MealName = Annotated[str, Field(max_length=80), AfterValidator(_plain_text)]

Diet = Literal["vegan", "vegetarian", "pescetarian", "gluten-free", "keto", "halal", "kosher"]
MealType = Literal["breakfast", "lunch", "dinner", "snack"]


# ---------- Detection ----------


class Box(BaseModel):
    """Corner coordinates, normalised to 0..1 of the image width / height."""

    x1: float
    y1: float
    x2: float
    y2: float


class Detection(BaseModel):
    label: str
    confidence: float
    box: Box


class Ingredient(BaseModel):
    label: str
    confidence: float = Field(description="Highest confidence seen for this label")
    count: int = Field(description="Boxes (image) or frames (video) containing it")


class DetectResponse(BaseModel):
    width: int
    height: int
    detections: list[Detection]
    ingredients: list[Ingredient]


class VideoDetectResponse(BaseModel):
    frames_analyzed: int
    ingredients: list[Ingredient]
    thumbnail: str | None = Field(description="JPEG data URL of the richest frame")
    thumbnail_detections: list[Detection]


# ---------- Meals ----------


class MealsRequest(BaseModel):
    ingredients: list[IngredientName] = Field(min_length=1, max_length=40)
    diets: list[Diet] = Field(default_factory=list)
    meal_type: MealType | None = None


class Meal(BaseModel):
    name: str
    description: str
    minutes: int = Field(description="Total preparation and cooking time in minutes")
    difficulty: Literal["easy", "medium", "hard"]
    ingredients_used: list[str] = Field(description="Which of the user's ingredients it uses")
    extra_ingredients: list[str] = Field(description="Anything needed beyond the user's list")
    steps: list[str]


class MealsResponse(BaseModel):
    meals: list[Meal]
    ignored: list[str] = Field(
        default_factory=list,
        description="Entries from the user's list that are not food and were left out",
    )


# ---------- Contact ----------


class ContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    message: str = Field(min_length=1, max_length=2000)
