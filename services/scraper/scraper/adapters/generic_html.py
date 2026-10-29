from __future__ import annotations

import logging
import re
from urllib.parse import urljoin

from bs4 import BeautifulSoup

from ..http_client import PoliteClient
from .base import ListItem

log = logging.getLogger(__name__)

KEYWORDS = (
    "recruit",
    "notification",
    "advertisement",
    "admit",
    "result",
    "vacancy",
    "corrigendum",
    "exam",
    "career",
    "opening",
)


def parse_notice_links(html: str, base_url: str, limit: int = 40) -> list[ListItem]:
    soup = BeautifulSoup(html, "lxml")
    items: list[ListItem] = []
    seen: set[str] = set()
    for a in soup.select("a[href]"):
        href = a.get("href", "").strip()
        title = " ".join(a.get_text(" ", strip=True).split())
        if not title or len(title) < 8:
            continue
        blob = f"{href} {title}".lower()
        if not any(k in blob for k in KEYWORDS) and not href.lower().endswith(".pdf"):
            continue
        full = urljoin(base_url, href)
        if full in seen:
            continue
        seen.add(full)
        date = None
        parent = a.parent.get_text(" ", strip=True) if a.parent else ""
        m = re.search(r"(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}-\d{2}-\d{2})", parent)
        if m:
            date = m.group(1)
        items.append(ListItem(title=title[:300], url=full, published_date=date))
        if len(items) >= limit:
            break
    return items


class GenericHtmlAdapter:
    key = "generic"

    def __init__(self, key: str):
        self.key = key

    def fetch_list(self, client: PoliteClient, list_url: str) -> list[ListItem]:
        if not client.check_robots_allowed(list_url):
            log.warning("robots.txt disallows %s", list_url)
            return []
        result = client.fetch(list_url)
        if result.status_code >= 400:
            log.warning("%s list page status %s", self.key, result.status_code)
            return []
        items = parse_notice_links(result.text, result.url)
        if not items:
            log.warning("%s found 0 items at %s", self.key, list_url)
        return items
