"""Copy jobs/notices/review_tasks/crawl_runs from local Docker Postgres to Supabase."""

from __future__ import annotations

import json
import os

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Json

LOCAL = "postgresql://postgres:Deoghar5373@127.0.0.1:5433/postgres"
REMOTE = os.environ.get(
    "DATABASE_URL",
    "postgresql://postgres.ofndjebukrtoklblkhyo:Deoghar5373@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require",
)


def copy_table(local, remote, table: str, columns: list[str], conflict: str | None = None):
    rows = local.execute(f"SELECT {', '.join(columns)} FROM {table}").fetchall()
    if not rows:
        print(f"{table}: 0 rows")
        return
    placeholders = ", ".join(["%s"] * len(columns))
    cols = ", ".join(columns)
    sql = f"INSERT INTO {table} ({cols}) VALUES ({placeholders})"
    if conflict:
        sql += f" ON CONFLICT {conflict} DO NOTHING"
    n = 0
    for row in rows:
        vals = []
        for c in columns:
            v = row[c]
            if isinstance(v, (dict, list)):
                v = Json(v)
            vals.append(v)
        try:
            remote.execute(sql, vals)
            n += 1
        except Exception as e:
            print(f"  skip {table}: {e}")
    remote.commit()
    print(f"{table}: copied {n}/{len(rows)}")


def main():
    with psycopg.connect(LOCAL, row_factory=dict_row) as local, psycopg.connect(REMOTE, row_factory=dict_row) as remote:
        # Map local source ids -> remote by adapter_key
        local_sources = {r["id"]: r for r in local.execute("SELECT * FROM sources").fetchall()}
        remote_by_key = {
            r["adapter_key"]: r for r in remote.execute("SELECT * FROM sources").fetchall()
        }
        id_map = {}
        for lid, s in local_sources.items():
            if s["adapter_key"] in remote_by_key:
                id_map[lid] = remote_by_key[s["adapter_key"]]["id"]
                remote.execute(
                    "UPDATE sources SET active=%s, list_url=%s, last_crawl_at=%s, last_error=%s, zero_item_streak=%s, updated_at=NOW() WHERE id=%s",
                    (
                        s["active"],
                        s["list_url"],
                        s["last_crawl_at"],
                        s["last_error"],
                        s["zero_item_streak"],
                        id_map[lid],
                    ),
                )
        remote.commit()
        print("sources mapped", len(id_map))

        # settings
        st = local.execute("SELECT * FROM scraper_settings WHERE id='global'").fetchone()
        if st:
            remote.execute(
                """
                UPDATE scraper_settings SET enabled=%s, default_cron=%s, rate_limit_seconds=%s,
                  shadow_mode=%s, evidence_recheck_cron=%s, updated_at=NOW() WHERE id='global'
                """,
                (st["enabled"], st["default_cron"], st["rate_limit_seconds"], st["shadow_mode"], st["evidence_recheck_cron"]),
            )
            remote.commit()
            print("settings synced")

        # jobs
        jobs = local.execute("SELECT * FROM jobs").fetchall()
        for j in jobs:
            try:
                remote.execute(
                    """
                    INSERT INTO jobs (id, slug, title, department, advt_no, status, official_url, verified_at,
                      fields, dedupe_key, parent_job_id, changelog, summary, created_at, updated_at)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (id) DO NOTHING
                    """,
                    (
                        j["id"], j["slug"], j["title"], j["department"], j["advt_no"], j["status"],
                        j["official_url"], j["verified_at"], Json(j["fields"] or {}), j["dedupe_key"],
                        j["parent_job_id"], Json(j["changelog"] or []), j["summary"], j["created_at"], j["updated_at"],
                    ),
                )
            except Exception as e:
                # slug conflict — skip
                print("job skip", j["slug"], e)
        remote.commit()
        print("jobs", len(jobs))

        notices = local.execute("SELECT * FROM notices").fetchall()
        for n in notices:
            sid = id_map.get(n["source_id"])
            if not sid:
                continue
            try:
                remote.execute(
                    """
                    INSERT INTO notices (id, source_id, job_id, title, url, published_date, content_hash, etag,
                      last_modified, fetched_at, pdf_s3_key, sha256, extracted_text, ai_fields, ai_confidence,
                      status, error_message, created_at, updated_at)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (id) DO NOTHING
                    """,
                    (
                        n["id"], sid, n["job_id"], n["title"], n["url"], n["published_date"], n["content_hash"],
                        n["etag"], n["last_modified"], n["fetched_at"], n["pdf_s3_key"], n["sha256"],
                        n["extracted_text"], Json(n["ai_fields"]) if n["ai_fields"] else None, n["ai_confidence"],
                        n["status"], n["error_message"], n["created_at"], n["updated_at"],
                    ),
                )
            except Exception as e:
                print("notice skip", e)
        remote.commit()
        print("notices", len(notices))

        tasks = local.execute("SELECT * FROM review_tasks").fetchall()
        for t in tasks:
            try:
                remote.execute(
                    """
                    INSERT INTO review_tasks (id, job_id, notice_id, title, status, flags, notes, created_at, updated_at)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (id) DO NOTHING
                    """,
                    (t["id"], t["job_id"], t["notice_id"], t["title"], t["status"], Json(t["flags"] or []), t["notes"], t["created_at"], t["updated_at"]),
                )
            except Exception as e:
                print("task skip", e)
        remote.commit()
        print("review_tasks", len(tasks))

        flags = local.execute("SELECT * FROM validation_flags").fetchall()
        for f in flags:
            try:
                remote.execute(
                    """
                    INSERT INTO validation_flags (id, job_id, field, severity, message, resolved, created_at)
                    VALUES (%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (id) DO NOTHING
                    """,
                    (f["id"], f["job_id"], f["field"], f["severity"], f["message"], f["resolved"], f["created_at"]),
                )
            except Exception as e:
                print("flag skip", e)
        remote.commit()
        print("validation_flags", len(flags))

        print("Done. Remote counts:")
        for t in ("jobs", "notices", "review_tasks", "sources"):
            c = remote.execute(f"SELECT count(*) AS c FROM {t}").fetchone()["c"]
            print(f"  {t}: {c}")


if __name__ == "__main__":
    main()
