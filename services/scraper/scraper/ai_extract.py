from __future__ import annotations

import json
import logging
import re
from typing import Any

from . import config

log = logging.getLogger(__name__)

SCHEMA_HINT = """
Return JSON with keys:
post_name, department, advertisement_number, vacancies_total,
vacancies_UR, vacancies_OBC, vacancies_SC, vacancies_ST, vacancies_EWS,
qualification, age_min, age_max, age_cutoff_date, fee_general, fee_other,
salary, application_start, application_end, apply_mode, official_url,
selection_steps (array of strings), conflict (boolean),
field_pages (object mapping field -> page number),
confidence (0-1 overall).
Dates YYYY-MM-DD. Amounts numbers in rupees. null if not stated.
"""


def extract_fields_with_claude(text: str) -> tuple[dict[str, Any] | None, float | None]:
    if not config.ANTHROPIC_API_KEY:
        return None, None
    if not text or len(text.strip()) < 40:
        return None, None

    try:
        import anthropic

        client = anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY)
        prompt = (
            "You extract facts from an Indian government recruitment notice. "
            "Use only the text provided. Do not use outside knowledge. "
            "Return JSON that matches the schema. If a field is not stated, return null. "
            "For every field, return the page number where you found it in field_pages. "
            "Dates must be YYYY-MM-DD. Amounts must be numbers in rupees. "
            "Copy post names and department names exactly as written. "
            "If two values conflict, return both and set conflict to true.\n\n"
            f"{SCHEMA_HINT}\n\nNOTICE TEXT:\n{text[:120000]}"
        )

        msg = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2000,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = "".join(getattr(b, "text", "") for b in msg.content)
        data = _parse_json(raw)
        if not data:
            # retry once
            msg = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=2000,
                messages=[
                    {"role": "user", "content": prompt + "\n\nPrevious output was invalid. Return ONLY JSON."},
                ],
            )
            raw = "".join(getattr(b, "text", "") for b in msg.content)
            data = _parse_json(raw)
        if not data:
            return None, None
        conf = data.get("confidence")
        try:
            conf_f = float(conf) if conf is not None else 0.5
        except (TypeError, ValueError):
            conf_f = 0.5
        mapped = _map_to_job_fields(data)
        return mapped, conf_f
    except Exception as e:
        log.warning("Claude extraction failed: %s", e)
        return None, None


def _parse_json(raw: str) -> dict[str, Any] | None:
    raw = raw.strip()
    m = re.search(r"\{[\s\S]*\}", raw)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except json.JSONDecodeError:
        return None


def _map_to_job_fields(data: dict[str, Any]) -> dict[str, Any]:
    return {
        "postName": data.get("post_name"),
        "department": data.get("department"),
        "advtNo": data.get("advertisement_number"),
        "vacanciesTotal": data.get("vacancies_total"),
        "vacanciesUR": data.get("vacancies_UR"),
        "vacanciesOBC": data.get("vacancies_OBC"),
        "vacanciesSC": data.get("vacancies_SC"),
        "vacanciesST": data.get("vacancies_ST"),
        "vacanciesEWS": data.get("vacancies_EWS"),
        "qualification": data.get("qualification"),
        "ageMin": data.get("age_min"),
        "ageMax": data.get("age_max"),
        "ageCutoffDate": data.get("age_cutoff_date"),
        "feeGeneral": data.get("fee_general"),
        "feeOther": data.get("fee_other"),
        "salary": data.get("salary"),
        "startDate": data.get("application_start"),
        "lastDate": data.get("application_end"),
        "applyMode": data.get("apply_mode"),
        "officialUrl": data.get("official_url"),
        "selectionSteps": data.get("selection_steps"),
        "conflict": data.get("conflict"),
        "fieldPages": data.get("field_pages"),
        "_raw": data,
    }
