import tempfile
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile
from fastapi.concurrency import run_in_threadpool

from app.config import Settings, get_settings
from app.deps import get_detector, limiter
from app.schemas import DetectResponse, VideoDetectResponse
from app.services.detector import Detector, InvalidMedia, analyse_video, open_image, summarise

router = APIRouter(prefix="/api", tags=["detection"])


async def _read_limited(file: UploadFile, max_mb: int) -> bytes:
    limit = max_mb * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, f"File is larger than {max_mb} MB.")
    if not data:
        raise HTTPException(400, "The uploaded file is empty.")
    return data


@router.post("/detect", response_model=DetectResponse)
@limiter.limit("30/minute")
async def detect_image(
    request: Request,
    image: UploadFile,
    detector: Detector = Depends(get_detector),
    settings: Settings = Depends(get_settings),
):
    """Detect ingredients in a photo. Boxes are normalised to the image size."""
    data = await _read_limited(image, settings.max_image_mb)
    try:
        picture = open_image(data)
    except InvalidMedia as exc:
        raise HTTPException(415, str(exc)) from exc

    detections = await run_in_threadpool(detector.detect, picture)
    return DetectResponse(
        width=picture.width,
        height=picture.height,
        detections=detections,
        ingredients=summarise([detections]),
    )


@router.post("/detect-video", response_model=VideoDetectResponse)
@limiter.limit("6/minute")
async def detect_video(
    request: Request,
    video: UploadFile,
    detector: Detector = Depends(get_detector),
    settings: Settings = Depends(get_settings),
):
    """Sample about one frame per second and detect ingredients in each."""
    data = await _read_limited(video, settings.max_video_mb)
    suffix = Path(video.filename or "").suffix.lower() or ".mp4"

    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / f"upload{suffix}"
        path.write_bytes(data)
        try:
            frames, groups, thumbnail, thumb_detections = await run_in_threadpool(
                analyse_video, path, detector, settings.max_video_frames
            )
        except InvalidMedia as exc:
            raise HTTPException(415, str(exc)) from exc

    return VideoDetectResponse(
        frames_analyzed=frames,
        ingredients=summarise(groups),
        thumbnail=thumbnail,
        thumbnail_detections=thumb_detections,
    )
