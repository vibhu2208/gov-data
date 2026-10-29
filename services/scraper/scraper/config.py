from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")
load_dotenv(ROOT.parents[1] / ".env")


def env(key: str, default: str | None = None) -> str | None:
    return os.getenv(key, default)


DATABASE_URL = env("DATABASE_URL", "postgresql://postgres:Deoghar5373@127.0.0.1:5433/postgres")
REDIS_URL = env("REDIS_URL", "redis://localhost:6379")
USER_AGENT = env("SCRAPER_USER_AGENT", "GovJobPipeline/1.0 (+admin@govjobs.local)")

S3_ENDPOINT = env("S3_ENDPOINT")
S3_REGION = env("S3_REGION", "ap-south-1")
S3_ACCESS_KEY_ID = env("S3_ACCESS_KEY_ID")
S3_SECRET_ACCESS_KEY = env("S3_SECRET_ACCESS_KEY")
S3_BUCKET = env("S3_BUCKET", "job-notices")
S3_FORCE_PATH_STYLE = env("S3_FORCE_PATH_STYLE", "true").lower() == "true"

LOCAL_STORAGE_FALLBACK = env("LOCAL_STORAGE_FALLBACK", "true").lower() == "true"
LOCAL_STORAGE_DIR = Path(env("LOCAL_STORAGE_DIR", str(ROOT / "data" / "notices")))

ANTHROPIC_API_KEY = env("ANTHROPIC_API_KEY", "")

QUEUE_CRAWL = "scraper:crawl"
QUEUE_CONTROL = "scraper:control"
