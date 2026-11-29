from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from sqlalchemy.exc import IntegrityError
import os

from app.config import settings
from app.database import SessionLocal
from app.models import *  # noqa: F401,F403 — registers all models with Base
from app.api.v1.router import api_router
from app.crud.user import crud_user

# ── Rate limiter ──────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: seed the superuser. Tables come from Alembic only
    # (`alembic upgrade head`); never create_all here, or new tables appear behind
    # Alembic's back and the next migration fails with "already exists".
    db = SessionLocal()
    try:
        if not crud_user.get_by_email(db, settings.FIRST_SUPERUSER_EMAIL):
            crud_user.create_user(
                db,
                email=settings.FIRST_SUPERUSER_EMAIL,
                name="Super Admin",
                password=settings.FIRST_SUPERUSER_PASSWORD,
                role="super_admin",
            )
            print(f"[SEED] Super admin created: {settings.FIRST_SUPERUSER_EMAIL}")
    except IntegrityError:
        db.rollback()
    finally:
        db.close()
    yield
    # Shutdown: nothing to clean up


app = FastAPI(
    title="Kanisa la Moravian Tanzania – Jimbo la Kusini Magharibi",
    description="REST API v1 for the Moravian Church Southern Western Province website.",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static file serving for uploaded media ────────────────────────────────────
os.makedirs(settings.MEDIA_DIR, exist_ok=True)
app.mount("/media/files", StaticFiles(directory=settings.MEDIA_DIR), name="media")

# ── API v1 router ─────────────────────────────────────────────────────────────
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok", "service": "Moravian Tanzania API v1"}
