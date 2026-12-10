"""Strict, shared date/time contract and validation errors for LL2 snapshots."""
from __future__ import annotations
import datetime as dt

class EventContractError(ValueError):
    """Raised when source data cannot safely be interpreted or published."""


def utc_datetime(value) -> dt.datetime:
    """Parse an ISO-8601 timestamp with an explicit timezone and normalize UTC."""
    if isinstance(value, dt.datetime):
        parsed = value
    elif isinstance(value, str):
        raw = value.strip()
        if not raw:
            raise EventContractError('Empty timestamp')
        if raw.endswith(('Z', 'z')):
            raw = raw[:-1] + '+00:00'
        try:
            parsed = dt.datetime.fromisoformat(raw)
        except ValueError as exc:
            raise EventContractError(f'Invalid ISO-8601 timestamp: {value!r}') from exc
    else:
        raise EventContractError('Timestamp must be an ISO-8601 string or datetime')
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise EventContractError('Timestamp must include an explicit UTC offset')
    return parsed.astimezone(dt.timezone.utc)


def utc_date(value) -> dt.date:
    """Parse a strict ISO-8601 calendar date (YYYY-MM-DD)."""
    if isinstance(value, dt.datetime):
        return utc_datetime(value).date()
    if isinstance(value, dt.date):
        return value
    if not isinstance(value, str) or not value.strip():
        raise EventContractError('Date must be an ISO-8601 YYYY-MM-DD string')
    try:
        return dt.date.fromisoformat(value.strip())
    except ValueError as exc:
        raise EventContractError(f'Invalid ISO-8601 date: {value!r}') from exc
