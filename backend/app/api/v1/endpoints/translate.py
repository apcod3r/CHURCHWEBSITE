from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
import httpx

from app.dependencies import get_current_active_admin

router = APIRouter(prefix="/translate", tags=["Translate"])

MYMEMORY_URL = "https://api.mymemory.translated.net/get"


class TranslateRequest(BaseModel):
    text: str
    source: str = "sw"
    target: str = "en"


class TranslateResponse(BaseModel):
    translated: str
    source: str
    target: str


@router.post("/", response_model=TranslateResponse)
async def translate_text(
    payload: TranslateRequest,
    _: None = Depends(get_current_active_admin),
):
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")
    if len(text) > 5000:
        raise HTTPException(status_code=400, detail="Text too long (max 5000 characters).")

    langpair = f"{payload.source}|{payload.target}"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                MYMEMORY_URL,
                params={"q": text, "langpair": langpair},
            )
        data = resp.json()
        translated = data.get("responseData", {}).get("translatedText", "")
        if not translated:
            raise ValueError("Empty translation response")
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Translation service unavailable: {exc}",
        )

    return TranslateResponse(
        translated=translated,
        source=payload.source,
        target=payload.target,
    )
