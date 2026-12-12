#!/usr/bin/env python3
"""Small, rate-limit-aware LL2 JSON fetcher for scheduled refresh jobs.

The anonymous LL2 quota is shared at the originating IP. Do not retry HTTP 429:
retries would spend more of that scarce quota. Network/server failures get
one bounded retry. All exceptions contain actionable, non-secret diagnostics.
"""
from __future__ import annotations

import json
import socket
import time
import urllib.error
import urllib.parse
import urllib.request


class LL2FetchError(RuntimeError):
    """HTTP transport or JSON decoding error; never a valid feed snapshot."""


def fetch_json(url, *, user_agent, timeout=35, opener=None, sleeper=None):
    opener = opener or urllib.request.urlopen
    sleeper = sleeper or time.sleep
    parsed = urllib.parse.urlparse(url)
    label = parsed.path  # avoid query string and any future credentials in logs
    request = urllib.request.Request(url, headers={
        'Accept': 'application/json', 'User-Agent': user_agent,
    })
    for attempt in range(2):
        try:
            with opener(request, timeout=timeout) as response:
                raw = response.read()
                try:
                    return json.loads(raw)
                except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as exc:
                    raise LL2FetchError(f'LL2 non-JSON or malformed response at {label}: {exc}') from exc
        except urllib.error.HTTPError as exc:
            status = exc.code
            if status == 429:
                retry_after = exc.headers.get('Retry-After') if exc.headers else None
                raise LL2FetchError(f'LL2 HTTP 429 rate limit at {label}; Retry-After={retry_after or "not provided"}. Stop this run; retain the last validated snapshot.') from exc
            if status in (500, 502, 503, 504) and attempt == 0:
                print(f'LL2 HTTP {status} at {label}; one bounded retry', flush=True)
                sleeper(2)
                continue
            raise LL2FetchError(f'LL2 HTTP {status} at {label} (attempt {attempt+1}/2); last good snapshot preserved.') from exc
        except (urllib.error.URLError, TimeoutError, socket.timeout, ConnectionError) as exc:
            if attempt == 0:
                print(f'LL2 transient transport failure at {label}; one bounded retry ({type(exc).__name__})', flush=True)
                sleeper(2)
                continue
            raise LL2FetchError(f'LL2 network failure at {label} after one retry: {type(exc).__name__}: {exc}') from exc
    raise LL2FetchError(f'LL2 fetch failed at {label}')
