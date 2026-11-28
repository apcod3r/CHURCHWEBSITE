from pydantic_settings import BaseSettings
from pydantic import ConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    APP_ENV: str = "development"
    ALLOWED_ORIGINS: str = "http://localhost:5173"
    API_V1_PREFIX: str = "/api/v1"
    MEDIA_DIR: str = "./media_uploads"
    MAX_UPLOAD_SIZE_MB: int = 200
    FIRST_SUPERUSER_EMAIL: str = "admin@moravian-tz.or.tz"
    FIRST_SUPERUSER_PASSWORD: str = "admin123"
    TRANSLATE_CONTACT_EMAIL: str = ""

    @property
    def origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]


settings = Settings()
