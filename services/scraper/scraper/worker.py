from __future__ import annotations

import json
import logging
import signal
import threading
import time
from datetime import datetime

import redis
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from croniter import croniter

from . import config
from .db import connect, get_settings, list_sources
from .pipeline import evidence_recheck, run_crawl
from .storage import ensure_bucket

log = logging.getLogger(__name__)


class ScraperWorker:
    def __init__(self):
        self.redis = redis.from_url(config.REDIS_URL, decode_responses=True)
        self.scheduler = BackgroundScheduler(timezone="Asia/Kolkata")
        self._stop = threading.Event()
        self._enabled_cache = False

    def start(self) -> None:
        ensure_bucket()
        self.reload_schedule()
        self.scheduler.start()
        pubsub = self.redis.pubsub(ignore_subscribe_messages=True)
        pubsub.subscribe(config.QUEUE_CONTROL)

        log.info("Scraper worker started. Redis=%s", config.REDIS_URL)
        while not self._stop.is_set():
            # control messages
            msg = pubsub.get_message(timeout=0.2)
            if msg and msg.get("type") == "message":
                self._handle_control(msg.get("data") or "")

            # crawl queue
            item = self.redis.lpop(config.QUEUE_CRAWL)
            if item:
                self._handle_job(item)
                continue

            # if enabled, ensure schedule is alive
            try:
                with connect() as conn:
                    settings = get_settings(conn)
                    self._enabled_cache = bool(settings["enabled"])
            except Exception as e:
                log.warning("settings poll failed: %s", e)

            time.sleep(0.5)

        pubsub.close()
        self.scheduler.shutdown(wait=False)
        log.info("Worker stopped")

    def stop(self) -> None:
        self._stop.set()

    def _handle_control(self, raw: str) -> None:
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            data = {"action": raw}
        action = data.get("action")
        log.info("Control: %s", action)
        if action in ("start", "stop", "reload"):
            self.reload_schedule()

    def _handle_job(self, raw: str) -> None:
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            log.error("Bad job payload: %s", raw)
            return
        adapter = data.get("adapter_key")
        reason = data.get("reason", "queue")
        if not adapter:
            return
        log.info("Running crawl %s (%s)", adapter, reason)
        with connect() as conn:
            result = run_crawl(conn, adapter, reason=reason)
        log.info("Crawl result %s: %s", adapter, result)

    def reload_schedule(self) -> None:
        self.scheduler.remove_all_jobs()
        with connect() as conn:
            settings = get_settings(conn)
            sources = list_sources(conn, active_only=False)

        if settings["enabled"]:
            for src in sources:
                if not src["active"]:
                    continue
                cron = src["frequency_cron"] or settings["default_cron"]
                if not _valid_cron(cron):
                    log.warning("Invalid cron for %s: %s", src["adapter_key"], cron)
                    continue
                trigger = CronTrigger.from_crontab(cron, timezone="Asia/Kolkata")
                self.scheduler.add_job(
                    self._enqueue_source,
                    trigger=trigger,
                    args=[src["adapter_key"]],
                    id=f"crawl_{src['adapter_key']}",
                    replace_existing=True,
                    max_instances=1,
                    coalesce=True,
                )
                log.info("Scheduled %s -> %s", src["adapter_key"], cron)

            recheck = settings.get("evidence_recheck_cron") or "0 6 * * *"
            if _valid_cron(recheck):
                self.scheduler.add_job(
                    self._run_recheck,
                    trigger=CronTrigger.from_crontab(recheck, timezone="Asia/Kolkata"),
                    id="evidence_recheck",
                    replace_existing=True,
                    max_instances=1,
                )
        else:
            log.info("Scraper disabled — no cron jobs active")

    def _enqueue_source(self, adapter_key: str) -> None:
        with connect() as conn:
            settings = get_settings(conn)
            if not settings["enabled"]:
                return
        payload = json.dumps(
            {
                "adapter_key": adapter_key,
                "reason": "scheduled",
                "enqueued_at": datetime.utcnow().isoformat() + "Z",
            }
        )
        self.redis.rpush(config.QUEUE_CRAWL, payload)
        log.info("Enqueued scheduled crawl %s", adapter_key)

    def _run_recheck(self) -> None:
        with connect() as conn:
            settings = get_settings(conn)
            if not settings["enabled"]:
                return
            result = evidence_recheck(conn)
        log.info("Evidence recheck: %s", result)


def _valid_cron(expr: str) -> bool:
    try:
        croniter(expr)
        return True
    except Exception:
        return False


def main() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    worker = ScraperWorker()

    def _sig(*_):
        worker.stop()

    signal.signal(signal.SIGINT, _sig)
    signal.signal(signal.SIGTERM, _sig)
    worker.start()


if __name__ == "__main__":
    main()
