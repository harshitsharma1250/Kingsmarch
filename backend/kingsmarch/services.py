"""Business logic: validation, actions and the deterministic simulation tick."""
import math

from . import data
from .geometry import distance, point_in_polygon


class ServiceError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def _is_int(value):
    return isinstance(value, int) and not isinstance(value, bool)


def _is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def _clean_name(value, default):
    if value is None:
        return default
    if not isinstance(value, str) or not value.strip():
        raise ServiceError("Name must be a non-empty string")
    value = value.strip()
    if len(value) > data.MAX_NAME_LENGTH:
        raise ServiceError("Name must be at most %d characters" % data.MAX_NAME_LENGTH)
    return value


def _lookup(table, key, label):
    if not isinstance(key, str):
        raise ServiceError("%s id must be a string" % label)
    item = table.get(key)
    if item is None:
        raise ServiceError("Unknown %s: %s" % (label.lower(), key), 404)
    return item


def region_at(x, y):
    for region in data.REGIONS:
        if point_in_polygon(x, y, region["polygon"]):
            return region
    return None


def army_total(army):
    return sum(army["units"].values())


# ---------------------------------------------------------------- structures

def place_structure(store, empire_id, type_id, x, y, name=None):
    empire = _lookup(store.empires, empire_id, "Empire")
    if not isinstance(type_id, str) or type_id not in data.STRUCTURE_TYPES_BY_ID:
        raise ServiceError("Unknown structure type")
    stype = data.STRUCTURE_TYPES_BY_ID[type_id]
    if not _is_number(x) or not _is_number(y):
        raise ServiceError("x and y must be finite numbers")

    region = region_at(x, y)
    if region is None:
        raise ServiceError("Location is outside the map")
    if region["empire_id"] != empire_id:
        owner = store.empires[region["empire_id"]]["name"]
        raise ServiceError("%s belongs to %s, not your empire" % (region["name"], owner), 403)
    for other in store.structures.values():
        if distance(x, y, other["x"], other["y"]) < data.STRUCTURE_MIN_SPACING:
            raise ServiceError("Too close to %s" % other["name"], 409)
    if empire["treasury"] < stype["cost"]:
        raise ServiceError("Treasury too low: %s costs %d, you have %d"
                           % (stype["name"], stype["cost"], empire["treasury"]))

    structure_id = "s%d" % store.next_structure
    store.next_structure += 1
    empire["treasury"] -= stype["cost"]
    structure = {
        "id": structure_id,
        "name": _clean_name(name, "%s %s" % (stype["name"], structure_id[1:])),
        "type_id": type_id,
        "empire_id": empire_id,
        "region_id": region["id"],
        "x": round(float(x), 1),
        "y": round(float(y), 1),
        "durability": stype["durability"],
    }
    store.structures[structure_id] = structure
    return structure


# -------------------------------------------------------------------- armies

def create_army(store, empire_id, structure_id, name, units, formation_id):
    _lookup(store.empires, empire_id, "Empire")
    structure = _lookup(store.structures, structure_id, "Structure")
    if structure["empire_id"] != empire_id:
        raise ServiceError("That fortress belongs to another empire", 403)
    name = _clean_name(name, None) if name is not None else None
    if name is None:
        raise ServiceError("Army name is required")
    if not isinstance(formation_id, str) or formation_id not in data.FORMATIONS_BY_ID:
        raise ServiceError("Unknown formation")

    if not isinstance(units, dict):
        raise ServiceError("units must be an object with infantry, cavalry and ranged counts")
    unknown = set(units) - set(data.UNIT_IDS)
    if unknown:
        raise ServiceError("Unknown unit category: %s" % ", ".join(sorted(unknown)))
    counts = {}
    for unit_id in data.UNIT_IDS:
        value = units.get(unit_id, 0)
        if not _is_int(value) or value < 0:
            raise ServiceError("%s count must be a whole number, 0 or more" % unit_id.capitalize())
        counts[unit_id] = value
    total = sum(counts.values())
    if total < 1:
        raise ServiceError("An army needs at least one unit")

    capacity = data.STRUCTURE_TYPES_BY_ID[structure["type_id"]]["capacity"]
    garrisoned = sum(army_total(a) for a in store.armies.values() if a["structure_id"] == structure_id)
    if garrisoned + total > capacity:
        raise ServiceError("%s holds %d units; %d already stationed, %d requested"
                           % (structure["name"], capacity, garrisoned, total))

    army_id = "a%d" % store.next_army
    store.next_army += 1
    army = {
        "id": army_id,
        "name": name,
        "empire_id": empire_id,
        "region_id": structure["region_id"],
        "structure_id": structure_id,
        "units": counts,
        "formation_id": formation_id,
        "x": structure["x"],
        "y": structure["y"],
        "order": None,
    }
    store.armies[army_id] = army
    return army


def move_army(store, empire_id, army_id, region_id):
    _lookup(store.empires, empire_id, "Empire")
    army = _lookup(store.armies, army_id, "Army")
    if army["empire_id"] != empire_id:
        raise ServiceError("That army belongs to another empire", 403)
    destination = _lookup(data.REGIONS_BY_ID, region_id, "Region")
    if army["order"] is not None:
        raise ServiceError("Army is already on the march", 409)
    if destination["id"] == army["region_id"]:
        raise ServiceError("Army is already in %s" % destination["name"])
    if destination["id"] not in data.REGIONS_BY_ID[army["region_id"]]["neighbors"]:
        raise ServiceError("%s is not connected to %s"
                           % (destination["name"], data.REGIONS_BY_ID[army["region_id"]]["name"]))
    if destination["empire_id"] != empire_id:
        raise ServiceError("Armies may only move through their own empire's regions", 403)

    target = destination["anchor"]
    army["order"] = {
        "from": (army["x"], army["y"]),
        "to_region": destination["id"],
        "to": target,
        "distance": distance(army["x"], army["y"], target[0], target[1]),
        "travelled": 0.0,
    }
    army["structure_id"] = None
    return army


# ---------------------------------------------------------------- simulation

def advance(store, steps=1):
    if not _is_int(steps) or not 1 <= steps <= 100:
        raise ServiceError("steps must be a whole number from 1 to 100")
    for _ in range(steps):
        store.tick += 1
        for army_id in sorted(store.armies):
            _step_army(store.armies[army_id])


def _step_army(army):
    order = army["order"]
    if order is None:
        return
    order["travelled"] += data.MOVE_SPEED
    if order["travelled"] >= order["distance"]:
        army["x"], army["y"] = order["to"]
        army["region_id"] = order["to_region"]
        army["order"] = None
        return
    t = order["travelled"] / order["distance"]
    fx, fy = order["from"]
    tx, ty = order["to"]
    army["x"] = fx + (tx - fx) * t
    army["y"] = fy + (ty - fy) * t


# ------------------------------------------------------------------ snapshot

def serialize_army(army):
    order = army["order"]
    return {
        "id": army["id"],
        "name": army["name"],
        "empire_id": army["empire_id"],
        "region_id": army["region_id"],
        "structure_id": army["structure_id"],
        "units": dict(army["units"]),
        "total": army_total(army),
        "formation_id": army["formation_id"],
        "x": round(army["x"], 1),
        "y": round(army["y"], 1),
        "status": "moving" if order else "idle",
        "destination_region_id": order["to_region"] if order else None,
        "destination": list(order["to"]) if order else None,
        "progress": round(order["travelled"] / order["distance"], 3) if order else None,
    }


def snapshot(store):
    regions = []
    for r in data.REGIONS:
        regions.append({
            "id": r["id"], "name": r["name"], "terrain": r["terrain"], "empire_id": r["empire_id"],
            "polygon": [list(p) for p in r["polygon"]], "anchor": list(r["anchor"]),
            "label": list(r["label"]), "neighbors": list(r["neighbors"]),
        })
    empires = []
    for e in store.empires.values():
        empires.append({
            "id": e["id"], "name": e["name"], "color": e["color"], "treasury": e["treasury"],
            "region_ids": [r["id"] for r in data.REGIONS if r["empire_id"] == e["id"]],
        })
    return {
        "map": {"width": data.MAP_WIDTH, "height": data.MAP_HEIGHT},
        "tick": store.tick,
        "move_speed": data.MOVE_SPEED,
        "regions": regions,
        "empires": empires,
        "structure_types": data.STRUCTURE_TYPES,
        "structures": list(store.structures.values()),
        "armies": [serialize_army(a) for a in store.armies.values()],
        "unit_types": data.UNIT_TYPES,
        "formations": data.FORMATIONS,
        "decor": data.DECOR,
    }
