import base64
import io
import logging
from collections import OrderedDict

import httpx
from PIL import Image

log = logging.getLogger(__name__)

API_URL = "https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/{model}"


class ImageServiceUnavailable(Exception):
    pass


class ImageService:
    """Generates a photo for a meal name with Cloudflare Workers AI.

    Results are kept in a small in-memory cache so repeated requests for the
    same meal do not spend the daily free allocation.
    """

    def __init__(self, account_id: str, api_token: str, model: str, cache_size: int = 64):
        self._url = API_URL.format(account_id=account_id, model=model)
        self._token = api_token
        self._configured = bool(account_id and api_token)
        self._cache: OrderedDict[str, bytes] = OrderedDict()
        self._cache_size = cache_size

    @property
    def configured(self) -> bool:
        return self._configured

    def generate(self, meal_name: str) -> bytes:
        """Blocking; call from a worker thread. Returns JPEG bytes."""
        if not self._configured:
            raise ImageServiceUnavailable("Image generation is not configured.")

        key = meal_name.lower()
        if key in self._cache:
            self._cache.move_to_end(key)
            return self._cache[key]

        prompt = (
            f"Professional food photography of {meal_name}, plated on a table, "
            "natural light, shallow depth of field, appetizing, high detail"
        )
        try:
            response = httpx.post(
                self._url,
                headers={"Authorization": f"Bearer {self._token}"},
                json={"prompt": prompt, "steps": 4},
                timeout=60,
            )
            response.raise_for_status()
            encoded = response.json()["result"]["image"]
            image = Image.open(io.BytesIO(base64.b64decode(encoded)))
            buffer = io.BytesIO()
            image.convert("RGB").save(buffer, format="JPEG", quality=88)
        except httpx.HTTPStatusError as exc:
            log.warning(
                "Image generation failed for %r: HTTP %s %s",
                meal_name, exc.response.status_code, exc.response.text[:300],
            )
            raise ImageServiceUnavailable("Image generation failed.") from exc
        except (httpx.HTTPError, KeyError, ValueError, OSError) as exc:
            log.warning("Image generation failed for %r: %s", meal_name, exc)
            raise ImageServiceUnavailable("Image generation failed.") from exc

        data = buffer.getvalue()
        self._cache[key] = data
        if len(self._cache) > self._cache_size:
            self._cache.popitem(last=False)
        return data
