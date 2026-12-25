"""Turn store state into the JSON-ready world snapshot sent to the client."""
from .. import data
from .armies import army_total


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


def _regions():
    return [{
        "id": r["id"], "name": r["name"], "terrain": r["terrain"], "empire_id": r["empire_id"],
        "polygon": [list(p) for p in r["polygon"]], "anchor": list(r["anchor"]),
        "label": list(r["label"]), "neighbors": list(r["neighbors"]),
    } for r in data.REGIONS]


def _empires(store):
    return [{
        "id": e["id"], "name": e["name"], "color": e["color"], "treasury": e["treasury"],
        "region_ids": [r["id"] for r in data.REGIONS if r["empire_id"] == e["id"]],
    } for e in store.empires.values()]


def snapshot(store):
    return {
        "map": {"width": data.MAP_WIDTH, "height": data.MAP_HEIGHT},
        "tick": store.tick,
        "move_speed": data.MOVE_SPEED,
        "regions": _regions(),
        "empires": _empires(store),
        "structure_types": data.STRUCTURE_TYPES,
        "structures": list(store.structures.values()),
        "armies": [serialize_army(a) for a in store.armies.values()],
        "unit_types": data.UNIT_TYPES,
        "formations": data.FORMATIONS,
        "events": list(reversed(store.events[-data.EVENTS_IN_SNAPSHOT:])),
        "decor": data.DECOR,
    }
