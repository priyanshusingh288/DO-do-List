from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    secret_key: str
    algorithm: str
    access_token_expire: int
    db_echo: bool = False  # Toggle SQL logging via .env instead of hardcoding

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()