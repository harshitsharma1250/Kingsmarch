"""Business logic. Route handlers and tests use this package, never the store directly."""
from .armies import army_total, create_army, disband_army, move_army
from .errors import ServiceError
from .simulation import advance
from .snapshot import serialize_army, snapshot
from .structures import place_structure, region_at

__all__ = [
    "ServiceError", "advance", "army_total", "create_army", "disband_army", "move_army",
    "place_structure", "region_at", "serialize_army", "snapshot",
]
