"""The deterministic simulation tick. No wall-clock time or randomness is used."""
from .. import data
from .errors import ServiceError
from .events import record
from .validation import is_int


def advance(store, steps=1):
    if not is_int(steps) or not 1 <= steps <= 100:
        raise ServiceError("steps must be a whole number from 1 to 100")
    for _ in range(steps):
        store.tick += 1
        for army_id in sorted(store.armies):
            _step_army(store, store.armies[army_id])


def _step_army(store, army):
    order = army["order"]
    if order is None:
        return
    order["travelled"] += data.MOVE_SPEED
    if order["travelled"] >= order["distance"]:
        army["x"], army["y"] = order["to"]
        army["region_id"] = order["to_region"]
        army["order"] = None
        record(store, "%s arrived in %s." % (army["name"], data.REGIONS_BY_ID[army["region_id"]]["name"]))
        return
    t = order["travelled"] / order["distance"]
    fx, fy = order["from"]
    tx, ty = order["to"]
    army["x"] = fx + (tx - fx) * t
    army["y"] = fy + (ty - fy) * t
