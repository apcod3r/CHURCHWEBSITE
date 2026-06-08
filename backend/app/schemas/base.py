from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class TimestampSchema(BaseModel):
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PaginatedResponse(BaseModel):
    total: int
    page: int
    per_page: int
    pages: int
    items: list
