from __future__ import annotations

import hashlib
import logging
from datetime import datetime, timezone
from urllib.parse import urlparse

from .adapters import get_adapter
from .adapters.ssc import content_hash_for_item
from .ai_extract import extract_fields_with_claude
from .db import (
    create_notice_and_job,
    finish_crawl_run,
    get_settings,
    get_source_by_adapter,
    notice_exists,
    start_crawl_run_safe,
    touch_source,
)
from .http_client import PoliteClient
from .pdf_extract import extract_text_from_pdf
from .storage import sha256_bytes, store_pdf
from .validate import link_related_jobs, persist_flags, validate_fields

log = logging.getLogger(__name__)


def run_crawl(conn, adapter_key: str, reason: str = "scheduled") -> dict:
    source = get_source_by_adapter(conn, adapter_key)
    if not source:
        return {"ok": False, "error": f"unknown source {adapter_key}"}

    settings = get_settings(conn)
    if not settings["enabled"] and reason not in ("admin_run_now", "admin_run_all", "manual"):
        finish = {"ok": False, "skipped": True, "reason": "scraper disabled"}
        return finish

    # Manual run_now still works even if globally stopped? Playbook: OFF stops new crawls.
    # Admin "Run SSC now" should work for testing — allow admin_* reasons always.
    if not settings["enabled"] and not str(reason).startswith("admin"):
        return {"ok": False, "skipped": True, "reason": "scraper disabled"}

    run_id = start_crawl_run_safe(conn, source["id"])
    client = PoliteClient(rate_limit_seconds=float(settings["rate_limit_seconds"] or 4))
    items_found = 0
    items_new = 0
    errors = 0
    message = None

    try:
        adapter = get_adapter(adapter_key)
        items = adapter.fetch_list(client, source["list_url"])
        items_found = len(items)

        if items_found == 0:
            touch_source(conn, source["id"], zero_items=True, error="Zero items returned")
            finish_crawl_run(
                conn,
                run_id,
                items_found=0,
                items_new=0,
                errors=0,
                status="partial",
                message="Zero items — possible selector drift",
            )
            return {"ok": True, "items_found": 0, "items_new": 0, "run_id": run_id}

        for item in items:
            try:
                ch = content_hash_for_item(item.title, item.url)
                existing = notice_exists(conn, source["id"], item.url)
                if existing and existing.get("content_hash") == ch and existing.get("status") in (
                    "downloaded",
                    "extracted",
                ):
                    continue

                pdf_key = None
                digest = None
                extracted = None
                status = "discovered"
                etag = None
                last_modified = None
                ai_fields = None
                ai_conf = None

                # Fetch document / page with conditional headers
                etag_in = existing.get("etag") if existing else None
                lm_in = existing.get("last_modified") if existing else None
                page = client.fetch(item.url, etag=etag_in, last_modified=lm_in)
                if page.not_modified:
                    continue

                etag = page.headers.get("etag")
                last_modified = page.headers.get("last-modified")
                content_type = page.headers.get("content-type", "")

                if page.status_code >= 400:
                    errors += 1
                    continue

                is_pdf = "pdf" in content_type.lower() or item.url.lower().endswith(".pdf")
                if is_pdf and page.content:
                    digest = sha256_bytes(page.content)
                    day = datetime.now(timezone.utc).strftime("%Y/%m/%d")
                    key = f"{adapter_key}/{day}/{digest[:16]}.pdf"
                    pdf_key = store_pdf(key, page.content)
                    status = "downloaded"
                    extracted, method = extract_text_from_pdf(page.content)
                    if extracted:
                        status = "extracted"
                        ai_fields, ai_conf = extract_fields_with_claude(extracted)
                        log.info("Extracted %s via %s (%s chars)", item.url, method, len(extracted))
                    else:
                        status = "downloaded"
                        message = (message or "") + "; OCR/text empty for some PDFs"
                else:
                    # HTML notice page — store hash of body as evidence stub
                    digest = hashlib.sha256(page.content).hexdigest()
                    extracted = page.text[:50000]
                    status = "extracted" if extracted else "discovered"

                notice_id, job_id = create_notice_and_job(
                    conn,
                    source=source,
                    title=item.title,
                    url=item.url,
                    published_date=item.published_date,
                    content_hash=ch,
                    etag=etag,
                    last_modified=last_modified,
                    pdf_key=pdf_key,
                    sha256=digest,
                    extracted_text=extracted,
                    status=status,
                    ai_fields=ai_fields,
                    ai_confidence=ai_conf,
                )

                fields = ai_fields or {}
                flags = validate_fields(
                    title=item.title,
                    department=source["name"],
                    official_url=item.url,
                    fields=fields,
                    source_domain=source["domain"],
                )
                persist_flags(conn, job_id, flags)
                link_related_jobs(conn, job_id, item.title, (ai_fields or {}).get("advtNo"))
                items_new += 1
            except Exception as e:
                errors += 1
                log.exception("Item failed %s: %s", item.url, e)

        err_rate = (errors / items_found) if items_found else 0
        if err_rate > 0.2:
            message = (message or "") + f"; high error rate {err_rate:.0%}"
            # slow down hint stored on source
            touch_source(conn, source["id"], error=message, reset_zero=items_new > 0)
        else:
            touch_source(conn, source["id"], reset_zero=True)

        status = "success" if errors == 0 else ("partial" if items_new else "failed")
        finish_crawl_run(
            conn,
            run_id,
            items_found=items_found,
            items_new=items_new,
            errors=errors,
            status=status,
            message=message or reason,
        )
        return {
            "ok": True,
            "run_id": run_id,
            "items_found": items_found,
            "items_new": items_new,
            "errors": errors,
        }
    except Exception as e:
        log.exception("Crawl failed for %s", adapter_key)
        touch_source(conn, source["id"], error=str(e))
        finish_crawl_run(
            conn,
            run_id,
            items_found=items_found,
            items_new=items_new,
            errors=errors + 1,
            status="failed",
            message=str(e),
        )
        return {"ok": False, "error": str(e), "run_id": run_id}
    finally:
        client.close()


def evidence_recheck(conn) -> dict:
    """Re-fetch official pages for open jobs; flag updates."""
    from .db import list_open_jobs_for_recheck, new_id

    settings = get_settings(conn)
    client = PoliteClient(rate_limit_seconds=float(settings["rate_limit_seconds"] or 4))
    checked = 0
    updated = 0
    try:
        rows = list_open_jobs_for_recheck(conn)
        for row in rows:
            url = row.get("notice_url")
            if not url:
                continue
            checked += 1
            try:
                res = client.fetch(url, etag=row.get("etag"), last_modified=row.get("last_modified"))
                if res.not_modified:
                    continue
                new_hash = hashlib.sha256(res.content).hexdigest()
                if row.get("content_hash") and new_hash == row.get("sha256"):
                    continue
                # changed — create update review task
                conn.execute(
                    """
                    INSERT INTO review_tasks (id, job_id, notice_id, title, status, flags, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, 'pending', %s::jsonb, NOW(), NOW())
                    """,
                    (
                        new_id(),
                        row["id"],
                        row["notice_id"],
                        f"Update: official page changed for {row['title']}",
                        '[{"severity":"info","message":"Evidence recheck detected change"}]',
                    ),
                )
                conn.execute(
                    """
                    UPDATE notices SET content_hash = %s, etag = %s, last_modified = %s, fetched_at = NOW(), updated_at = NOW()
                    WHERE id = %s
                    """,
                    (
                        new_hash,
                        res.headers.get("etag"),
                        res.headers.get("last-modified"),
                        row["notice_id"],
                    ),
                )
                conn.commit()
                updated += 1
            except Exception as e:
                log.warning("Recheck failed for %s: %s", url, e)
        return {"ok": True, "checked": checked, "updated": updated}
    finally:
        client.close()
