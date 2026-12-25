"""Static mock data and rules. Import everything from here: `from kingsmarch import data`."""
from .catalog import (FORMATIONS, FORMATIONS_BY_ID, STRUCTURE_TYPES, STRUCTURE_TYPES_BY_ID,
                      UNIT_IDS, UNIT_TYPES)
from .constants import (EVENTS_IN_SNAPSHOT, MAP_HEIGHT, MAP_WIDTH, MAX_EVENTS, MAX_NAME_LENGTH,
                        MOVE_SPEED, STRUCTURE_MIN_SPACING)
from .decor import DECOR
from .regions import REGIONS, REGIONS_BY_ID, RIVERS
from .seed import EMPIRES, seed_state

__all__ = [
    "DECOR", "EMPIRES", "EVENTS_IN_SNAPSHOT", "FORMATIONS", "FORMATIONS_BY_ID", "MAP_HEIGHT", "MAP_WIDTH",
    "MAX_EVENTS", "MAX_NAME_LENGTH", "MOVE_SPEED", "REGIONS", "REGIONS_BY_ID", "RIVERS",
    "STRUCTURE_MIN_SPACING", "STRUCTURE_TYPES", "STRUCTURE_TYPES_BY_ID", "UNIT_IDS", "UNIT_TYPES",
    "seed_state",
]
