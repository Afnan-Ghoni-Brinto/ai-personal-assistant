from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "NEXORA API"
    # Built-in SQLite file: no password or database server needed.
    # (Old DATABASE_URL lines in .env are ignored on purpose.)
    db_url: str = "sqlite:///./nexora.db"

    # Any OpenAI-compatible provider works (Groq, Ollama, OpenRouter, ...).
    ai_api_key: str = ""
    ai_base_url: str = "https://api.groq.com/openai/v1"
    ai_model: str = "llama-3.3-70b-versatile"
    ai_max_tokens: int = 1024

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

settings = Settings()
