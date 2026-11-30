import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.dependencies import get_current_editor
from app.config import settings
from app.utils.images import NotAnImage, compress_image

router = APIRouter(prefix="/media", tags=["Media"])

ALLOWED_TYPES = {
    # Images
    # (SVG is refused: it can carry scripts)
    "image/jpeg", "image/png", "image/webp", "image/gif",
    # Video
    "video/mp4", "video/webm", "video/ogg", "video/quicktime",
    "video/x-msvideo", "video/x-ms-wmv",
    # Audio
    "audio/mpeg", "audio/mp4", "audio/ogg", "audio/wav",
    "audio/webm", "audio/x-m4a",
    # Documents (constitution, policies)
    "application/pdf",
}


def _safe_filename(filename: str) -> str:
    """Return just the basename, stripping any path components."""
    return os.path.basename(filename)


@router.post("/upload", dependencies=[Depends(get_current_editor)])
async def upload_file(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type '{file.content_type}' not allowed.")

    contents = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit.")

    # A PDF must really be one (its first bytes), not just be called one.
    if file.content_type == "application/pdf" and not contents.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="This file is not a PDF.")

    safe_name = _safe_filename(file.filename or "file")
    ext = os.path.splitext(safe_name)[1]
    # Photos are made web-sized (rotated, at most 1920 px, quality 80) before saving.
    if file.content_type.startswith("image/"):
        try:
            contents, ext = compress_image(contents, file.content_type)
        except NotAnImage:
            raise HTTPException(status_code=400, detail="This file is not a picture.")
    filename = f"{uuid.uuid4().hex}{ext}"
    media_dir = os.path.abspath(settings.MEDIA_DIR)
    dest = os.path.join(media_dir, filename)

    os.makedirs(media_dir, exist_ok=True)
    with open(dest, "wb") as f:
        f.write(contents)

    return {"filename": filename, "url": f"/media/files/{filename}", "size": len(contents)}


@router.delete("/files/{filename}", dependencies=[Depends(get_current_editor)])
def delete_file(filename: str):
    media_dir = os.path.abspath(settings.MEDIA_DIR)
    safe_name = _safe_filename(filename)
    if not safe_name or safe_name != filename:
        raise HTTPException(status_code=400, detail="Invalid filename.")

    path = os.path.abspath(os.path.join(media_dir, safe_name))
    if not path.startswith(media_dir + os.sep):
        raise HTTPException(status_code=400, detail="Invalid filename.")

    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="File not found.")

    os.remove(path)
    return {"detail": "Deleted."}
