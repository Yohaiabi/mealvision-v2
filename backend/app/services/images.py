import io
import logging
from collections import OrderedDict

from huggingface_hub import InferenceClient

log = logging.getLogger(__name__)


class ImageServiceUnavailable(Exception):
    pass


class ImageService:
    """Generates a photo for a meal name, with a small in-memory cache."""

    def __init__(self, token: str, model: str, cache_size: int = 64):
        self._model = model
        self._client = InferenceClient(token=token) if token else None
        self._cache: OrderedDict[str, bytes] = OrderedDict()
        self._cache_size = cache_size

    @property
    def configured(self) -> bool:
        return self._client is not None

    def generate(self, meal_name: str) -> bytes:
        """Blocking; call from a worker thread. Returns JPEG bytes."""
        if not self._client:
            raise ImageServiceUnavailable("Image generation is not configured.")

        key = meal_name.lower()
        if key in self._cache:
            self._cache.move_to_end(key)
            return self._cache[key]

        try:
            image = self._client.text_to_image(
                f"Professional food photography of {meal_name}, plated, natural light, "
                "shallow depth of field, high detail",
                model=self._model,
                negative_prompt="cartoon, drawing, anime, text, watermark, deformed, blurry",
                height=512,
                width=512,
                num_inference_steps=30,
            )
        except Exception as exc:  # noqa: BLE001 - provider raises many error types
            log.warning("Image generation failed for %r: %s", meal_name, exc)
            raise ImageServiceUnavailable("Image generation failed.") from exc

        buffer = io.BytesIO()
        image.convert("RGB").save(buffer, format="JPEG", quality=88)
        data = buffer.getvalue()

        self._cache[key] = data
        if len(self._cache) > self._cache_size:
            self._cache.popitem(last=False)
        return data
