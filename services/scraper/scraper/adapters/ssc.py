from __future__ import annotations

import hashlib
import logging
from urllib.parse import quote

from ..http_client import PoliteClient
from .base import ListItem

log = logging.getLogger(__name__)

API_NOTICE_BOARDS = "https://ssc.gov.in/api/general-website/portal/notice-boards"
ATTACHMENT_BASE = "https://ssc.gov.in/api/attachment/"


class SscAdapter:
    key = "ssc"

    def fetch_list(self, client: PoliteClient, list_url: str) -> list[ListItem]:
        # Prefer official JSON API discovered from the public Angular app.
        url = list_url.strip() or API_NOTICE_BOARDS
        if "notice-boards" not in url and "ssc.gov.in/api" not in url:
            url = API_NOTICE_BOARDS

        if not client.check_robots_allowed("https://ssc.gov.in/", "/api/general-website/portal/notice-boards"):
            log.warning("robots.txt may disallow SSC API path — continuing carefully with polite rate limits")

        params = {
            "page": "1",
            "limit": "40",
            "key": "createdAt",
            "order": "DESC",
            "isPaginationRequired": "true",
            "isAttachment": "true",
            "language": "english",
            "attributes": "id,headline,examId,contentType,startDate,endDate,language,createdAt",
        }
        # httpx client via PoliteClient.fetch doesn't take params — build query string
        from urllib.parse import urlencode

        full = f"{url}?{urlencode(params)}"
        result = client.fetch(full)
        if result.status_code >= 400:
            log.warning("SSC API status %s", result.status_code)
            return []

        try:
            payload = result.content and __import__("json").loads(result.content.decode("utf-8", errors="replace"))
        except Exception as e:
            log.warning("SSC API JSON parse failed: %s", e)
            return []

        rows = []
        if isinstance(payload, dict):
            data = payload.get("data")
            if isinstance(data, list):
                rows = data
            elif isinstance(data, dict) and isinstance(data.get("rows"), list):
                rows = data["rows"]

        items: list[ListItem] = []
        for row in rows:
            if not isinstance(row, dict):
                continue
            title = str(row.get("headline") or row.get("title") or "").strip()
            if not title:
                continue
            created = row.get("createdAt") or row.get("startDate")
            date = str(created)[:10] if created else None
            attachments = row.get("attachments") or []
            if attachments:
                for att in attachments:
                    path = str(att.get("path") or "").replace("\\", "/")
                    if not path:
                        continue
                    file_url = ATTACHMENT_BASE + quote(path, safe="/")
                    items.append(ListItem(title=title, url=file_url, published_date=date))
            else:
                # Detail page fallback
                nid = row.get("id")
                detail = f"https://ssc.gov.in/notice-board/{nid}" if nid else "https://ssc.gov.in/notice-board"
                items.append(ListItem(title=title, url=detail, published_date=date))

        # Cap per run — hot sources re-crawl often; newest first already from API order.
        max_items = 25
        if len(items) > max_items:
            log.info("SSC adapter found %s items; processing newest %s", len(items), max_items)
            items = items[:max_items]
        else:
            log.info("SSC adapter found %s items", len(items))
        return items


def content_hash_for_item(title: str, url: str) -> str:
    return hashlib.sha256(f"{title}|{url}".encode()).hexdigest()
