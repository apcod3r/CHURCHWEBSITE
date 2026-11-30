from typing import Optional
from pydantic import BaseModel, field_validator
from app.schemas.base import TimestampSchema


def _uploaded_file(url: Optional[str]) -> Optional[str]:
    # Only files uploaded to this site, never links to other sites.
    if url is not None and not (url.startswith("/media/files/") and "/" not in url[len("/media/files/"):]):
        raise ValueError("file_url must be a file uploaded to this site")
    return url


class DocumentBase(BaseModel):
    title_sw: str
    title_en: str
    description_sw: Optional[str] = None
    description_en: Optional[str] = None
    file_url: str
    file_size: Optional[int] = None
    sort_order: int = 0
    published: bool = False

    _check_file = field_validator("file_url")(_uploaded_file)


class DocumentCreate(DocumentBase):
    pass


class DocumentUpdate(BaseModel):
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    description_sw: Optional[str] = None
    description_en: Optional[str] = None
    file_url: Optional[str] = None
    file_size: Optional[int] = None
    sort_order: Optional[int] = None
    published: Optional[bool] = None

    _check_file = field_validator("file_url")(_uploaded_file)


class DocumentResponse(TimestampSchema, DocumentBase):
    id: int
