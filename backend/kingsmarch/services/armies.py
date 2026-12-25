from .. import data
from ..geometry import distance
from .errors import ServiceError
from .events import record
from .validation import clean_name, is_int, lookup


def army_total(army):
    return sum(army["units"].values())


def create_army(store, empire_id, structure_id, name, units, formation_id):
    empire = lookup(store.empires, empire_id, "Empire")
    structure = lookup(store.structures, structure_id, "Structure")
    if structure["empire_id"] != empire_id:
        raise ServiceError("That fortress belongs to another empire", 403)
    if name is None:
        raise ServiceError("Army name is required")
    name = clean_name(name, None)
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
        if not is_int(value) or value < 0:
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
    record(store, "%s raised %s (%d units) at %s." % (empire["name"], name, total, structure["name"]))
    return army


def move_army(store, empire_id, army_id, region_id):
    lookup(store.empires, empire_id, "Empire")
    army = lookup(store.armies, army_id, "Army")
    if army["empire_id"] != empire_id:
        raise ServiceError("That army belongs to another empire", 403)
    destination = lookup(data.REGIONS_BY_ID, region_id, "Region")
    if army["order"] is not None:
        raise ServiceError("Army is already on the march", 409)
    if destination["id"] == army["region_id"]:
        raise ServiceError("Army is already in %s" % destination["name"])
    current = data.REGIONS_BY_ID[army["region_id"]]
    if destination["id"] not in current["neighbors"]:
        raise ServiceError("%s is not connected to %s" % (destination["name"], current["name"]))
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
    record(store, "%s marches from %s to %s." % (army["name"], current["name"], destination["name"]))
    return army


def disband_army(store, empire_id, army_id):
    lookup(store.empires, empire_id, "Empire")
    army = lookup(store.armies, army_id, "Army")
    if army["empire_id"] != empire_id:
        raise ServiceError("That army belongs to another empire", 403)
    if army["order"] is not None:
        raise ServiceError("An army on the march cannot be disbanded", 409)
    del store.armies[army_id]
    record(store, "%s was disbanded." % army["name"])
    return army
