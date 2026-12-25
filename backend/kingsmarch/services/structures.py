from .. import data
from ..geometry import distance, point_in_polygon
from .errors import ServiceError
from .events import record
from .validation import clean_name, is_number, lookup


def region_at(x, y):
    """The region containing map point (x, y), or None if it is off the map."""
    for region in data.REGIONS:
        if point_in_polygon(x, y, region["polygon"]):
            return region
    return None


def place_structure(store, empire_id, type_id, x, y, name=None):
    empire = lookup(store.empires, empire_id, "Empire")
    if not isinstance(type_id, str) or type_id not in data.STRUCTURE_TYPES_BY_ID:
        raise ServiceError("Unknown structure type")
    stype = data.STRUCTURE_TYPES_BY_ID[type_id]
    if not is_number(x) or not is_number(y):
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
    name = clean_name(name, "%s %s" % (stype["name"], structure_id[1:]))
    store.next_structure += 1
    empire["treasury"] -= stype["cost"]
    structure = {
        "id": structure_id,
        "name": name,
        "type_id": type_id,
        "empire_id": empire_id,
        "region_id": region["id"],
        "x": round(float(x), 1),
        "y": round(float(y), 1),
        "durability": stype["durability"],
    }
    store.structures[structure_id] = structure
    record(store, "%s built %s in %s." % (empire["name"], name, region["name"]))
    return structure
