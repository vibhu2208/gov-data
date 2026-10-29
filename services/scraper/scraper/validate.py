from __future__ import annotations

import json
import re
from datetime import datetime
from typing import Any
from urllib.parse import urlparse

from .db import new_id


def validate_fields(
    *,
    title: str,
    department: str | None,
    official_url: str | None,
    fields: dict[str, Any],
    source_domain: str | None = None,
) -> list[dict[str, str]]:
    flags: list[dict[str, str]] = []
    f = fields or {}

    def date_ok(v: Any) -> str | None:
        if not v:
            return None
        s = str(v)
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", s):
            return None
        try:
            datetime.strptime(s, "%Y-%m-%d")
            return s
        except ValueError:
            return None

    start = date_ok(f.get("startDate") or f.get("applicationStart"))
    end = date_ok(f.get("lastDate") or f.get("applicationEnd"))
    if f.get("lastDate") and not end:
        flags.append({"field": "lastDate", "severity": "red", "message": "Last date must be YYYY-MM-DD"})
    if start and end and end < start:
        flags.append({"field": "lastDate", "severity": "red", "message": "Last date is before start date"})

    def num(v: Any) -> float | None:
        try:
            if v is None or v == "":
                return None
            return float(v)
        except (TypeError, ValueError):
            return None

    total = num(f.get("vacanciesTotal"))
    parts = [num(f.get(k)) for k in ("vacanciesUR", "vacanciesOBC", "vacanciesSC", "vacanciesST", "vacanciesEWS")]
    if total is not None and any(p is not None for p in parts):
        s = sum(p or 0 for p in parts)
        if s > 0 and s != total:
            flags.append(
                {
                    "field": "vacancies",
                    "severity": "red",
                    "message": f"Category vacancies ({s}) do not add up to total ({total})",
                }
            )

    amin = num(f.get("ageMin"))
    amax = num(f.get("ageMax"))
    if amin is not None and amax is not None and amin > amax:
        flags.append({"field": "age", "severity": "amber", "message": "Minimum age is above maximum age"})
    if (amin is not None or amax is not None) and not f.get("ageCutoffDate"):
        flags.append({"field": "ageCutoffDate", "severity": "amber", "message": "Age cut-off date missing"})

    fee = f.get("feeGeneral")
    if fee not in (None, "") and num(fee) is None:
        flags.append({"field": "fee", "severity": "amber", "message": "Fee must be numeric (rupees)"})

    if official_url:
        try:
            host = (urlparse(official_url).hostname or "").replace("www.", "")
            if source_domain:
                domain = source_domain.replace("www.", "")
                if not host.endswith(domain):
                    flags.append(
                        {
                            "field": "officialUrl",
                            "severity": "red",
                            "message": f"Official URL host {host} is not on source domain {domain}",
                        }
                    )
        except Exception:
            flags.append({"field": "officialUrl", "severity": "red", "message": "Official URL is not valid"})
    else:
        flags.append({"field": "officialUrl", "severity": "red", "message": "Official URL is required to publish"})

    return flags


def persist_flags(conn, job_id: str, flags: list[dict[str, str]]) -> None:
    conn.execute("DELETE FROM validation_flags WHERE job_id = %s", (job_id,))
    for f in flags:
        conn.execute(
            """
            INSERT INTO validation_flags (id, job_id, field, severity, message, resolved, created_at)
            VALUES (%s, %s, %s, %s::"FlagSeverity", %s, false, NOW())
            """,
            (new_id(), job_id, f["field"], f["severity"], f["message"]),
        )
    conn.commit()


def link_related_jobs(conn, job_id: str, title: str, advt_no: str | None) -> None:
    """Attach admit card / result style jobs to a parent by advt or exam-ish title."""
    title_l = title.lower()
    kind = None
    if "admit" in title_l:
        kind = "admit"
    elif "result" in title_l or "answer key" in title_l:
        kind = "result"
    if not kind:
        return

    parent = None
    if advt_no:
        parent = conn.execute(
            "SELECT id FROM jobs WHERE advt_no = %s AND id <> %s ORDER BY created_at ASC LIMIT 1",
            (advt_no, job_id),
        ).fetchone()
    if not parent:
        # fuzzy: strip admit/result words and match
        core = re.sub(r"\b(admit card|result|answer key|download)\b", "", title_l)
        core = re.sub(r"\s+", " ", core).strip()
        if len(core) >= 8:
            parent = conn.execute(
                """
                SELECT id FROM jobs
                WHERE id <> %s AND lower(title) LIKE %s
                  AND lower(title) NOT LIKE '%%admit%%'
                  AND lower(title) NOT LIKE '%%result%%'
                ORDER BY created_at ASC LIMIT 1
                """,
                (job_id, f"%{core[:40]}%"),
            ).fetchone()
    if parent:
        conn.execute("UPDATE jobs SET parent_job_id = %s, updated_at = NOW() WHERE id = %s", (parent["id"], job_id))
        conn.commit()
