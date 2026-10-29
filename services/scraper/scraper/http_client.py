from __future__ import annotations

import logging
import os
import ssl
import time
from dataclasses import dataclass

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from . import config

log = logging.getLogger(__name__)


def _certifi_path() -> str | None:
    override = os.getenv("SSL_CERT_FILE") or os.getenv("REQUESTS_CA_BUNDLE")
    if override and os.path.isfile(override):
        return override
    try:
        import certifi

        return certifi.where()
    except Exception:
        return None


def _ssl_verify():
    """Prefer certifi CA bundle (fixes most Windows CERTIFICATE_VERIFY_FAILED cases)."""
    path = _certifi_path()
    if path:
        return path
    try:
        return ssl.create_default_context()
    except Exception:
        return True


@dataclass
class FetchResult:
    status_code: int
    content: bytes
    text: str
    headers: dict[str, str]
    url: str
    not_modified: bool = False


class PoliteClient:
    def __init__(self, rate_limit_seconds: float = 4.0):
        self.rate_limit_seconds = max(3.0, rate_limit_seconds)
        self._last_host_at: dict[str, float] = {}
        self._insecure_hosts: set[str] = set()
        verify = _ssl_verify()
        log.info("HTTP TLS verify using: %s", verify if isinstance(verify, str) else type(verify).__name__)
        self.client = httpx.Client(
            headers={"User-Agent": config.USER_AGENT, "Accept": "text/html,application/xhtml+xml,application/pdf,*/*"},
            follow_redirects=True,
            timeout=45.0,
            verify=verify,
        )
        # Separate client for hosts with broken intermediate chains (e.g. some bank portals).
        self.insecure_client = httpx.Client(
            headers={"User-Agent": config.USER_AGENT, "Accept": "text/html,application/xhtml+xml,application/pdf,*/*"},
            follow_redirects=True,
            timeout=45.0,
            verify=False,
        )

    def close(self) -> None:
        self.client.close()
        self.insecure_client.close()

    def _wait(self, host: str) -> None:
        now = time.monotonic()
        last = self._last_host_at.get(host, 0)
        delay = self.rate_limit_seconds - (now - last)
        if delay > 0:
            time.sleep(delay)
        self._last_host_at[host] = time.monotonic()

    def _client_for(self, host: str) -> httpx.Client:
        return self.insecure_client if host in self._insecure_hosts else self.client

    def check_robots_allowed(self, base_url: str, path: str = "/") -> bool:
        """Best-effort robots.txt check. Returns True if allowed or robots unavailable."""
        from urllib.parse import urljoin, urlparse
        from urllib.robotparser import RobotFileParser

        parsed = urlparse(base_url)
        robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
        try:
            self._wait(parsed.netloc)
            rp = RobotFileParser()
            r = self._get(robots_url)
            if r.status_code >= 400:
                return True
            rp.parse(r.text.splitlines())
            return rp.can_fetch(config.USER_AGENT, urljoin(base_url, path))
        except Exception as e:
            log.warning("robots.txt check failed for %s: %s", robots_url, e)
            return True

    def _get(self, url: str, headers: dict[str, str] | None = None) -> httpx.Response:
        from urllib.parse import urlparse

        host = urlparse(url).netloc
        try:
            return self._client_for(host).get(url, headers=headers or {})
        except httpx.ConnectError as e:
            msg = str(e)
            if "CERTIFICATE_VERIFY_FAILED" in msg or "SSL" in msg:
                log.warning(
                    "TLS verify failed for %s (%s). Retrying once without verify "
                    "(broken server cert chain — common on some Indian portals).",
                    host,
                    e,
                )
                self._insecure_hosts.add(host)
                return self.insecure_client.get(url, headers=headers or {})
            raise

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=30), reraise=True)
    def fetch(
        self,
        url: str,
        *,
        etag: str | None = None,
        last_modified: str | None = None,
    ) -> FetchResult:
        from urllib.parse import urlparse

        host = urlparse(url).netloc
        self._wait(host)
        headers: dict[str, str] = {}
        if etag:
            headers["If-None-Match"] = etag
        if last_modified:
            headers["If-Modified-Since"] = last_modified
        r = self._get(url, headers=headers)
        if r.status_code == 304:
            return FetchResult(304, b"", "", dict(r.headers), str(r.url), not_modified=True)
        if r.status_code == 429 or r.status_code >= 500:
            r.raise_for_status()
        return FetchResult(
            status_code=r.status_code,
            content=r.content,
            text=r.text,
            headers={k.lower(): v for k, v in r.headers.items()},
            url=str(r.url),
        )
