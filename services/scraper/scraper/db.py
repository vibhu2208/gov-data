from __future__ import annotations

import json
import secrets
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Iterator
from urllib.parse import urlparse

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Json

from . import config


def _now() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return secrets.token_urlsafe(16)


def _infer_page_type(title: str) -> str:
    t = title.lower()
    if "admit" in t or "hall ticket" in t:
        return "admit_card"
    if "result" in t or "cut-off" in t or "cut off" in t or "merit list" in t:
        return "result"
    if "answer key" in t or "objection" in t:
        return "answer_key"
    if "syllabus" in t or "exam pattern" in t:
        return "syllabus"
    return "job"


@contextmanager
def connect() -> Iterator[psycopg.Connection]:
    with psycopg.connect(config.DATABASE_URL, row_factory=dict_row) as conn:
        yield conn


def get_settings(conn: psycopg.Connection) -> dict[str, Any]:
    row = conn.execute("SELECT * FROM scraper_settings WHERE id = %s", ("global",)).fetchone()
    if not row:
        conn.execute(
            """
            INSERT INTO scraper_settings (id, enabled, default_cron, rate_limit_seconds, shadow_mode, evidence_recheck_cron)
            VALUES ('global', false, '*/15 * * * *', 4, true, '0 6 * * *')
            """
        )
        conn.commit()
        row = conn.execute("SELECT * FROM scraper_settings WHERE id = %s", ("global",)).fetchone()
    return row  # type: ignore


def list_sources(conn: psycopg.Connection, active_only: bool = False) -> list[dict[str, Any]]:
    if active_only:
        return list(conn.execute("SELECT * FROM sources WHERE active = true ORDER BY name").fetchall())
    return list(conn.execute("SELECT * FROM sources ORDER BY name").fetchall())


def get_source_by_adapter(conn: psycopg.Connection, adapter_key: str) -> dict[str, Any] | None:
    return conn.execute("SELECT * FROM sources WHERE adapter_key = %s", (adapter_key,)).fetchone()


def start_crawl_run_safe(conn: psycopg.Connection, source_id: str) -> str:
    rid = new_id()
    conn.execute(
        """
        INSERT INTO crawl_runs (id, source_id, started_at, status)
        VALUES (%s, %s, %s, 'running')
        """,
        (rid, source_id, _now()),
    )
    conn.commit()
    return rid


def finish_crawl_run(
    conn: psycopg.Connection,
    run_id: str,
    *,
    items_found: int,
    items_new: int,
    errors: int,
    status: str,
    message: str | None = None,
) -> None:
    conn.execute(
        """
        UPDATE crawl_runs
        SET finished_at = %s, items_found = %s, items_new = %s, errors = %s, status = %s, message = %s
        WHERE id = %s
        """,
        (_now(), items_found, items_new, errors, status, message, run_id),
    )
    conn.commit()


def touch_source(
    conn: psycopg.Connection,
    source_id: str,
    *,
    error: str | None = None,
    zero_items: bool = False,
    reset_zero: bool = False,
) -> None:
    if reset_zero:
        conn.execute(
            "UPDATE sources SET last_crawl_at = %s, last_error = NULL, zero_item_streak = 0, updated_at = %s WHERE id = %s",
            (_now(), _now(), source_id),
        )
    elif zero_items:
        conn.execute(
            """
            UPDATE sources
            SET last_crawl_at = %s, last_error = %s, zero_item_streak = zero_item_streak + 1, updated_at = %s
            WHERE id = %s
            """,
            (_now(), error, _now(), source_id),
        )
    else:
        conn.execute(
            "UPDATE sources SET last_crawl_at = %s, last_error = %s, updated_at = %s WHERE id = %s",
            (_now(), error, _now(), source_id),
        )
    row = conn.execute("SELECT zero_item_streak, active FROM sources WHERE id = %s", (source_id,)).fetchone()
    if row and row["zero_item_streak"] >= 5 and row["active"]:
        conn.execute(
            "UPDATE sources SET active = false, last_error = %s, updated_at = %s WHERE id = %s",
            ("Auto-paused: zero items streak >= 5 (selector drift?)", _now(), source_id),
        )
    conn.commit()


def notice_exists(conn: psycopg.Connection, source_id: str, url: str) -> dict[str, Any] | None:
    return conn.execute(
        "SELECT * FROM notices WHERE source_id = %s AND url = %s",
        (source_id, url),
    ).fetchone()


def slugify(title: str) -> str:
    import re

    s = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return (s[:80] or "job") + "-" + str(_now().year)


def normalize_post(title: str) -> str:
    import re

    t = title.lower()
    t = re.sub(r"\b(recruitment|notification|advertisement|advt|exam)\b", "", t)
    t = re.sub(r"[^a-z0-9]+", " ", t).strip()
    return re.sub(r"\s+", " ", t)


def build_dedupe_key(department: str | None, advt_no: str | None, title: str) -> str:
    year = _now().year
    return "|".join(
        [
            (department or "unknown").strip().lower(),
            (advt_no or "no-advt").strip().lower(),
            normalize_post(title) or "untitled",
            str(year),
        ]
    )


def create_notice_and_job(
    conn: psycopg.Connection,
    *,
    source: dict[str, Any],
    title: str,
    url: str,
    published_date: str | None,
    content_hash: str | None,
    etag: str | None,
    last_modified: str | None,
    pdf_key: str | None,
    sha256: str | None,
    extracted_text: str | None,
    status: str,
    ai_fields: dict | None = None,
    ai_confidence: float | None = None,
) -> tuple[str, str]:
    notice_id = new_id()
    job_id = new_id()
    slug = slugify(title)
    while conn.execute("SELECT 1 FROM jobs WHERE slug = %s", (slug,)).fetchone():
        slug = f"{slug}-{new_id()[:4]}"

    department = source["name"]
    dedupe = build_dedupe_key(department, (ai_fields or {}).get("advtNo"), title)
    existing = conn.execute("SELECT id, changelog FROM jobs WHERE dedupe_key = %s", (dedupe,)).fetchone()

    fields: dict[str, Any] = {}
    if ai_fields:
        fields = {k: v for k, v in ai_fields.items() if not str(k).startswith("_")}

    if existing:
        job_id = existing["id"]
        changelog = existing["changelog"] if isinstance(existing["changelog"], list) else []
        if isinstance(existing["changelog"], str):
            changelog = json.loads(existing["changelog"] or "[]")
        changelog.append({"at": _now().isoformat(), "reason": "notice_update", "url": url, "title": title})
        conn.execute(
            """
            UPDATE jobs SET title = %s, official_url = %s, fields = fields || %s::jsonb,
              changelog = %s::jsonb, status = 'review', updated_at = %s
            WHERE id = %s
            """,
            (title, url, json.dumps(fields), json.dumps(changelog), _now(), job_id),
        )
    else:
        page_type = _infer_page_type(title)
        conn.execute(
            """
            INSERT INTO jobs (id, slug, title, department, advt_no, status, page_type, official_url, fields, dedupe_key, changelog, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, 'draft', %s::"PageType", %s, %s::jsonb, %s, '[]'::jsonb, %s, %s)
            """,
            (
                job_id,
                slug,
                title,
                department,
                (ai_fields or {}).get("advtNo"),
                page_type,
                url,
                json.dumps(fields),
                dedupe,
                _now(),
                _now(),
            ),
        )

    existing_notice = notice_exists(conn, source["id"], url)
    if existing_notice:
        notice_id = existing_notice["id"]
        conn.execute(
            """
            UPDATE notices SET title = %s, content_hash = %s, etag = %s, last_modified = %s,
              fetched_at = %s, pdf_s3_key = COALESCE(%s, pdf_s3_key), sha256 = COALESCE(%s, sha256),
              extracted_text = COALESCE(%s, extracted_text), ai_fields = COALESCE(%s, ai_fields),
              ai_confidence = COALESCE(%s, ai_confidence), status = %s::"NoticeStatus",
              job_id = %s, updated_at = %s
            WHERE id = %s
            """,
            (
                title,
                content_hash,
                etag,
                last_modified,
                _now(),
                pdf_key,
                sha256,
                extracted_text,
                Json(ai_fields) if ai_fields else None,
                ai_confidence,
                status,
                job_id,
                _now(),
                notice_id,
            ),
        )
    else:
        conn.execute(
            """
            INSERT INTO notices (
              id, source_id, job_id, title, url, published_date, content_hash, etag, last_modified,
              fetched_at, pdf_s3_key, sha256, extracted_text, ai_fields, ai_confidence, status, created_at, updated_at
            ) VALUES (
              %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s::"NoticeStatus", %s, %s
            )
            """,
            (
                notice_id,
                source["id"],
                job_id,
                title,
                url,
                published_date,
                content_hash,
                etag,
                last_modified,
                _now(),
                pdf_key,
                sha256,
                extracted_text,
                Json(ai_fields) if ai_fields else None,
                ai_confidence,
                status,
                _now(),
                _now(),
            ),
        )

    conn.execute(
        """
        INSERT INTO review_tasks (id, job_id, notice_id, title, status, flags, created_at, updated_at)
        VALUES (%s, %s, %s, %s, 'pending', '[]'::jsonb, %s, %s)
        """,
        (new_id(), job_id, notice_id, f"Review: {title}", _now(), _now()),
    )
    conn.commit()
    return notice_id, job_id


def list_open_jobs_for_recheck(conn: psycopg.Connection) -> list[dict[str, Any]]:
    return list(
        conn.execute(
            """
            SELECT j.*, n.url AS notice_url, n.etag, n.last_modified, n.content_hash, n.sha256,
                   n.id AS notice_id, n.source_id
            FROM jobs j
            JOIN notices n ON n.job_id = j.id
            WHERE j.status IN ('draft', 'review', 'published')
            ORDER BY j.updated_at ASC
            LIMIT 50
            """
        ).fetchall()
    )


def host_of(url: str) -> str:
    try:
        return urlparse(url).hostname or ""
    except Exception:
        return ""
