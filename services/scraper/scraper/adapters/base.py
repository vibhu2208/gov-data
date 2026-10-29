from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from ..http_client import PoliteClient


@dataclass
class ListItem:
    title: str
    url: str
    published_date: str | None = None


class SourceAdapter(Protocol):
    key: str

    def fetch_list(self, client: PoliteClient, list_url: str) -> list[ListItem]:
        ...
