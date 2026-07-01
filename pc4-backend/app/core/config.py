from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://pc4:pc4@localhost:5433/pc4_ds"
    jwt_secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24
    default_alert_radius_km: float = 1.0
    backend_port: int = 8000

    class Config:
        env_file = ".env"


settings = Settings()
