import base64
import io
import logging
import threading
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from app.schemas import Box, Detection, Ingredient

log = logging.getLogger(__name__)


class InvalidMedia(Exception):
    """The uploaded file could not be decoded as an image or video."""


class Detector:
    """YOLO wrapper. The model is loaded once and inference is serialised."""

    def __init__(self, weights: Path, confidence: float, threads: int = 1):
        self._weights = weights
        self._confidence = confidence
        self._threads = threads
        self._model = None
        self._lock = threading.Lock()

    @property
    def loaded(self) -> bool:
        return self._model is not None

    def load(self) -> None:
        with self._lock:
            if self._model is not None:
                return
            import torch
            from ultralytics import YOLO

            torch.set_num_threads(self._threads)
            log.info("Loading YOLO weights from %s", self._weights)
            self._model = YOLO(str(self._weights))
            log.info("YOLO ready (%d classes)", len(self._model.names))

    def detect(self, image: Image.Image) -> list[Detection]:
        self.load()
        with self._lock:
            result = self._model.predict(
                source=image, imgsz=640, conf=self._confidence, verbose=False
            )[0]

        detections = []
        for xyxyn, conf, cls in zip(
            result.boxes.xyxyn.tolist(), result.boxes.conf.tolist(), result.boxes.cls.tolist()
        ):
            x1, y1, x2, y2 = (round(v, 4) for v in xyxyn)
            detections.append(
                Detection(
                    label=_clean_label(result.names[int(cls)]),
                    confidence=round(conf, 3),
                    box=Box(x1=x1, y1=y1, x2=x2, y2=y2),
                )
            )
        detections.sort(key=lambda d: d.confidence, reverse=True)
        return detections


def _clean_label(name: str) -> str:
    return name.replace("_", " ").replace("-", " ").strip().lower()


def open_image(data: bytes) -> Image.Image:
    """Decode an upload and apply EXIF rotation so boxes match what browsers show."""
    try:
        image = Image.open(io.BytesIO(data))
        image = ImageOps.exif_transpose(image)
        return image.convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise InvalidMedia("The file is not a readable image.") from exc


def summarise(groups: list[list[Detection]]) -> list[Ingredient]:
    """Collapse detections into one row per label.

    `groups` is one list per image or per video frame. For a single image the
    count is the number of boxes; across frames it is the number of frames.
    """
    single = len(groups) == 1
    best: dict[str, float] = {}
    count: dict[str, int] = {}
    for detections in groups:
        labels = [d.label for d in detections]
        for d in detections:
            best[d.label] = max(best.get(d.label, 0.0), d.confidence)
        for label in labels if single else set(labels):
            count[label] = count.get(label, 0) + 1
    rows = [Ingredient(label=k, confidence=best[k], count=count[k]) for k in best]
    rows.sort(key=lambda r: r.confidence, reverse=True)
    return rows


def analyse_video(path: Path, detector: Detector, max_frames: int):
    """Sample roughly one frame per second and run detection on each.

    Returns (frames_analyzed, per-frame detections, thumbnail data URL,
    detections belonging to the thumbnail frame).
    """
    import cv2

    capture = cv2.VideoCapture(str(path))
    if not capture.isOpened():
        raise InvalidMedia("The file is not a readable video.")

    fps = capture.get(cv2.CAP_PROP_FPS)
    if not 1 <= fps <= 120:  # browsers often record WebM without a usable frame rate
        fps = 30
    step = max(1, round(fps))

    groups: list[list[Detection]] = []
    best_frame, best_detections = None, []
    index = 0
    try:
        while len(groups) < max_frames:
            if not capture.grab():
                break
            if index % step == 0:
                ok, frame = capture.retrieve()
                if ok:
                    image = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                    detections = detector.detect(image)
                    groups.append(detections)
                    if best_frame is None or len(detections) > len(best_detections):
                        best_frame, best_detections = image, detections
            index += 1
    finally:
        capture.release()

    if not groups:
        raise InvalidMedia("No frames could be read from the video.")

    return len(groups), groups, _to_data_url(best_frame), best_detections


def _to_data_url(image: Image.Image, max_side: int = 960) -> str:
    image = image.copy()
    image.thumbnail((max_side, max_side))
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=85)
    return "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode()
