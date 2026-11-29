from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.cache import cache_delete_prefix, cache_get, cache_set
from app.crud.site_settings import get_site_settings, update_site_settings
from app.dependencies import get_current_editor, get_db
from app.schemas.site_settings import SiteSettingsResponse, SiteSettingsUpdate

router = APIRouter(prefix="/site-settings", tags=["Site settings"])
_PREFIX = "site-settings:"


@router.get("", response_model=SiteSettingsResponse)
def read_site_settings(db: Session = Depends(get_db)):
    key = f"{_PREFIX}one"
    cached = cache_get(key)
    if cached is not None:
        return cached
    result = SiteSettingsResponse.model_validate(get_site_settings(db))
    cache_set(key, result)
    return result


@router.put("", response_model=SiteSettingsResponse, dependencies=[Depends(get_current_editor)])
def write_site_settings(payload: SiteSettingsUpdate, db: Session = Depends(get_db)):
    row = update_site_settings(db, payload.model_dump(exclude_unset=True))
    cache_delete_prefix(_PREFIX)
    return SiteSettingsResponse.model_validate(row)
