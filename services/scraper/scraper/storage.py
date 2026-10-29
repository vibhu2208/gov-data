from __future__ import annotations

import hashlib
import logging
from pathlib import Path

import boto3
from botocore.client import Config
from botocore.exceptions import BotoCoreError, ClientError

from . import config

log = logging.getLogger(__name__)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _s3_client():
    if not config.S3_ACCESS_KEY_ID or not config.S3_SECRET_ACCESS_KEY:
        return None
    return boto3.client(
        "s3",
        endpoint_url=config.S3_ENDPOINT,
        region_name=config.S3_REGION,
        aws_access_key_id=config.S3_ACCESS_KEY_ID,
        aws_secret_access_key=config.S3_SECRET_ACCESS_KEY,
        config=Config(signature_version="s3v4", s3={"addressing_style": "path" if config.S3_FORCE_PATH_STYLE else "auto"}),
    )


def store_pdf(key: str, data: bytes, content_type: str = "application/pdf") -> str:
    """Upload to S3; fall back to local disk. Returns storage key."""
    digest = sha256_bytes(data)
    client = _s3_client()
    if client:
        try:
            client.put_object(
                Bucket=config.S3_BUCKET,
                Key=key,
                Body=data,
                ContentType=content_type,
                Metadata={"sha256": digest},
            )
            log.info("Uploaded s3://%s/%s (%s bytes)", config.S3_BUCKET, key, len(data))
            return key
        except (BotoCoreError, ClientError) as e:
            log.warning("S3 upload failed (%s); using local fallback", e)

    if config.LOCAL_STORAGE_FALLBACK:
        path = config.LOCAL_STORAGE_DIR / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        log.info("Stored locally %s", path)
        return f"local:{path.as_posix()}"

    raise RuntimeError("No storage backend available")


def ensure_bucket() -> None:
    client = _s3_client()
    if not client:
        config.LOCAL_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
        return
    try:
        client.head_bucket(Bucket=config.S3_BUCKET)
    except Exception:
        try:
            client.create_bucket(
                Bucket=config.S3_BUCKET,
                CreateBucketConfiguration={"LocationConstraint": config.S3_REGION},
            )
        except Exception as e:
            log.warning("Could not create/ensure bucket %s: %s", config.S3_BUCKET, e)
    config.LOCAL_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
