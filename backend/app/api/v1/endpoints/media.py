import os, uuid, shutil
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.dependencies import get_current_editor
from app.config import settings

router = APIRouter(prefix="/media", tags=["Media"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif",
                 "video/mp4", "audio/mpeg", "audio/mp4"}


@router.post("/upload", dependencies=[Depends(get_current_editor)])
async def upload_file(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type '{file.content_type}' not allowed.")

    contents = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit.")

    ext = os.path.splitext(file.filename or "file")[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    dest = os.path.join(settings.MEDIA_DIR, filename)
    os.makedirs(settings.MEDIA_DIR, exist_ok=True)

    with open(dest, "wb") as f:
        f.write(contents)

    return {"filename": filename, "url": f"/media/files/{filename}", "size": len(contents)}


@router.delete("/files/{filename}", dependencies=[Depends(get_current_editor)])
def delete_file(filename: str):
    path = os.path.join(settings.MEDIA_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="File not found.")
    os.remove(path)
    return {"detail": "Deleted."}
