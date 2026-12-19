from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "NEXORA API"

    # Database. Default is a local SQLite file (nothing to install).
    # For a public site set DB_URL to a hosted PostgreSQL address.
    # (Old DATABASE_URL lines in .env are ignored on purpose.)
    db_url: str = "sqlite:///./nexora.db"

    # Any OpenAI-compatible provider works (Groq, Ollama, OpenRouter, ...).
    ai_api_key: str = ""
    ai_base_url: str = "https://api.groq.com/openai/v1"
    ai_model: str = "openai/gpt-oss-120b"
    ai_max_tokens: int = 2048

    # Accounts
    secret_key: str = ""          # signs login sessions. Set a long random value when hosting.
    invite_code: str = ""         # if set, people need this code to create an account
    session_days: int = 30

    # Protection for your free AI quota (per signed-in user)
    ai_per_minute: int = 12
    ai_per_day: int = 120

    # Hosting
    docs_enabled: bool = True     # set DOCS_ENABLED=false on a public site
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
