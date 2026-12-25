"""Small input checks shared by the services."""
import math

from .. import data
from .errors import ServiceError


def is_int(value):
    return isinstance(value, int) and not isinstance(value, bool)


def is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def clean_name(value, default):
    """Return a trimmed name, or `default` when value is None. Reject blank or overlong names."""
    if value is None:
        return default
    if not isinstance(value, str) or not value.strip():
        raise ServiceError("Name must be a non-empty string")
    value = value.strip()
    if len(value) > data.MAX_NAME_LENGTH:
        raise ServiceError("Name must be at most %d characters" % data.MAX_NAME_LENGTH)
    return value


def lookup(table, key, label):
    """Fetch table[key], raising 400 for a non-string id and 404 for an unknown one."""
    if not isinstance(key, str):
        raise ServiceError("%s id must be a string" % label)
    item = table.get(key)
    if item is None:
        raise ServiceError("Unknown %s: %s" % (label.lower(), key), 404)
    return item
