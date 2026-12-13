from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    secret_key: str
    algorithm: str
    access_token_expire: int
    database_url :str
    db_echo: bool = False 

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()