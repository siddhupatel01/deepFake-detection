from pydantic_settings import BaseSettings
from typing import List, Optional
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "Smart Real-Time Deepfake Detection System"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    # Database configuration (Defaults to SQLite, can be swapped with PostgreSQL)
    DATABASE_URL: str = "sqlite+aiosqlite:///./deepfake_detection.db"
    
    # Decision thresholds
    # High confidence thresholds for real vs fake
    DEEPFAKE_THRESHOLD: float = 0.65
    REAL_THRESHOLD: float = 0.35
    # Quality threshold below which result is strictly UNCERTAIN
    MIN_QUALITY_SCORE: float = 40.0
    MIN_RESOLUTION_PIXELS: int = 128 * 128
    
    # Security
    JWT_SECRET: str = "deepfake-forensics-media-auth-secret-key-2026"
    ALGORITHM: str = "HS256"
    
    # CORS
    CORS_ORIGINS: List[str] = ["*"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
