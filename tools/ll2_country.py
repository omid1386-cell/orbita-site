"""Conservative country-code extraction for Launch Library 2 objects.

Only explicit country fields are used. Vessel flags, organization names and
operator nationality are never used as substitutes for a recovery-site country.
"""
from __future__ import annotations
import re

_CODE = re.compile(r'^[A-Z]{3}$')


def _collect(value):
    out = []
    if isinstance(value, dict):
        for key in ('alpha_3_code', 'country_code', 'iso3', 'alpha3'):
            raw = value.get(key)
            if isinstance(raw, str):
                code = raw.strip().upper()
                if _CODE.fullmatch(code):
                    out.append(code)
        for key in ('country', 'countries', 'location'):
            if key in value:
                out.extend(_collect(value[key]))
    elif isinstance(value, (list, tuple)):
        for item in value:
            out.extend(_collect(item))
    elif isinstance(value, str):
        code = value.strip().upper()
        if _CODE.fullmatch(code):
            out.append(code)
    return out


def country_code(value):
    """Return an explicit ISO alpha-3 country code, or None if ambiguous/unknown."""
    codes = list(dict.fromkeys(_collect(value)))
    return codes[0] if len(codes) == 1 else None


def country_of(value):
    """Alias emphasizing that the country belongs to the supplied place object."""
    return country_code(value)
