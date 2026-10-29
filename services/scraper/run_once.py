"""Run a single adapter crawl: python run_once.py ssc"""

from __future__ import annotations

import logging
import sys

from scraper.db import connect
from scraper.pipeline import run_crawl
from scraper.storage import ensure_bucket


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    adapter = sys.argv[1] if len(sys.argv) > 1 else "ssc"
    ensure_bucket()
    with connect() as conn:
        # Force admin reason so it runs even when globally stopped
        result = run_crawl(conn, adapter, reason="admin_run_now")
    print(result)


if __name__ == "__main__":
    main()
