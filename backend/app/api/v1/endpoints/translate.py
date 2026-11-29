from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.dependencies import get_current_editor
from app.services import translation
from app.services.translation import TranslationError

router = APIRouter(prefix="/translate", tags=["Translate"])


class TranslateRequest(BaseModel):
    text: str = Field(max_length=10_000)
    source: Literal["sw", "en"] = "sw"
    target: Literal["sw", "en"] = "en"
    format: Literal["text", "html"] = "text"


class TranslateResponse(BaseModel):
    translated: str
    source: str
    target: str


@router.post("/", response_model=TranslateResponse)
async def translate_text(
    payload: TranslateRequest,
    _: None = Depends(get_current_editor),
):
    """For editors and above (media staff write most content). Long text is translated
    piece by piece, so articles of any length up to 10 000 characters work."""
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")
    try:
        if payload.format == "html":
            translated = await translation.translate_html(text, payload.source, payload.target)
        else:
            translated = await translation.translate_text(text, payload.source, payload.target)
    except TranslationError as exc:
        if exc.code == "quota":
            raise HTTPException(status_code=429, detail={"code": "translation_quota"})
        raise HTTPException(status_code=503, detail={"code": "translation_unavailable"})
    return TranslateResponse(translated=translated, source=payload.source, target=payload.target)
