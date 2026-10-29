from __future__ import annotations

from typing import Callable

from .base import ListItem, SourceAdapter
from .employment_news import EmploymentNewsAdapter
from .ibps import IbpsAdapter
from .nta import NtaAdapter
from .sbi import SbiAdapter
from .ssc import SscAdapter
from .upsc import UpscAdapter

ADAPTERS: dict[str, Callable[[], SourceAdapter]] = {
    "ssc": SscAdapter,
    "upsc": UpscAdapter,
    "nta": NtaAdapter,
    "ibps": IbpsAdapter,
    "sbi": SbiAdapter,
    "employment_news": EmploymentNewsAdapter,
}


def get_adapter(key: str) -> SourceAdapter:
    factory = ADAPTERS.get(key)
    if not factory:
        raise KeyError(f"Unknown adapter: {key}")
    return factory()


__all__ = ["ADAPTERS", "get_adapter", "ListItem", "SourceAdapter"]
