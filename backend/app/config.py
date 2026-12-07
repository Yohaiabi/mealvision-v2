from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")

    # Recipe generation
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash-lite"

    # Meal photos
    cloudflare_account_id: str = ""
    cloudflare_api_token: str = ""
    image_model: str = "@cf/black-forest-labs/flux-1-schnell"

    # Detection
    yolo_weights: Path = BACKEND_DIR / "weights" / "best.pt"
    yolo_confidence: float = 0.35
    torch_threads: int = 1
    preload_model: bool = True

    # Upload limits
    max_image_mb: int = 10
    max_video_mb: int = 30
    max_video_frames: int = 20

    # Comma-separated origins allowed to call the API
    cors_origins: str = "http://localhost:5173"

    # Contact form
    mail_server: str = "smtp.gmail.com"
    mail_port: int = 587
    mail_username: str = ""
    mail_password: str = ""
    contact_recipient: str = ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
