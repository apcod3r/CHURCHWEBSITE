from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth, news, events, leaders, programs,
    branches, departments, sermons, gallery,
    contact, users, media, translate, hero, history, site_settings, documents,
)

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(news.router)
api_router.include_router(events.router)
api_router.include_router(leaders.router)
api_router.include_router(programs.router)
api_router.include_router(branches.router)
api_router.include_router(departments.router)
api_router.include_router(sermons.router)
api_router.include_router(gallery.router)
api_router.include_router(contact.router)
api_router.include_router(users.router)
api_router.include_router(media.router)
api_router.include_router(translate.router)
api_router.include_router(hero.router)
api_router.include_router(hero.verse_router)
api_router.include_router(history.router)
api_router.include_router(site_settings.router)
api_router.include_router(documents.router)
