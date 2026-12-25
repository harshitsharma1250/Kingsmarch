"""Mock seed data for the prototype.

All of this is hand-written fictional data. Nothing here is generated
procedurally except the decorative tree/mountain glyph positions, which are
scattered with a fixed random seed so they are identical on every start.
"""
import random

from .geometry import distance, point_in_polygon

MAP_WIDTH = 1000
MAP_HEIGHT = 700

# Map pixels an army travels per simulation tick.
MOVE_SPEED = 25
# Minimum distance between two structures, in map pixels.
STRUCTURE_MIN_SPACING = 40
MAX_NAME_LENGTH = 40

# Four regions laid out as a 2x2 grid with jagged shared borders.
# Adjacency forms a ring: aldermoor - stonereach - thornwood - silverrun.
REGIONS = [
    {
        "id": "aldermoor",
        "name": "Aldermoor",
        "terrain": "plains",
        "empire_id": "valdoran",
        "polygon": [(0, 0), (500, 0), (470, 120), (530, 230), (490, 350),
                    (380, 365), (260, 330), (120, 370), (0, 340)],
        "anchor": (250, 210),
        "label": (250, 60),
        "neighbors": ["stonereach", "silverrun"],
    },
    {
        "id": "stonereach",
        "name": "Stonereach",
        "terrain": "mountains",
        "empire_id": "valdoran",
        "polygon": [(500, 0), (1000, 0), (1000, 350), (880, 340), (760, 375),
                    (620, 330), (490, 350), (530, 230), (470, 120)],
        "anchor": (750, 210),
        "label": (750, 60),
        "neighbors": ["aldermoor", "thornwood"],
    },
    {
        "id": "thornwood",
        "name": "Thornwood",
        "terrain": "forest",
        "empire_id": "kharesh",
        "polygon": [(490, 350), (620, 330), (760, 375), (880, 340), (1000, 350),
                    (1000, 700), (500, 700), (480, 590), (520, 470)],
        "anchor": (750, 490),
        "label": (750, 645),
        "neighbors": ["stonereach", "silverrun"],
    },
    {
        "id": "silverrun",
        "name": "Silverrun",
        "terrain": "river",
        "empire_id": "kharesh",
        "polygon": [(0, 340), (120, 370), (260, 330), (380, 365), (490, 350),
                    (520, 470), (480, 590), (500, 700), (0, 700)],
        "anchor": (250, 440),
        "label": (250, 645),
        "neighbors": ["aldermoor", "thornwood"],
    },
]
REGIONS_BY_ID = {r["id"]: r for r in REGIONS}

RIVERS = [
    {"id": "river-alder", "points": [(120, 0), (150, 70), (110, 140), (160, 220), (130, 290), (150, 345)]},
    {"id": "river-silver", "points": [(0, 470), (90, 520), (170, 480), (260, 540), (350, 520), (430, 600), (470, 700)]},
]

EMPIRES = [
    {"id": "valdoran", "name": "Valdoran Dominion", "color": "#b5483a", "treasury": 1500},
    {"id": "kharesh", "name": "Kharesh League", "color": "#3f6fa8", "treasury": 1800},
]

STRUCTURE_TYPES = [
    {"id": "palisade_fort", "name": "Palisade Fort", "capacity": 200, "durability": 100, "cost": 200,
     "description": "Timber walls on an earth bank. Cheap and quick to raise."},
    {"id": "stone_castle", "name": "Stone Castle", "capacity": 500, "durability": 300, "cost": 500,
     "description": "A keep and curtain wall in dressed stone."},
    {"id": "grand_fortress", "name": "Grand Fortress", "capacity": 1000, "durability": 600, "cost": 1000,
     "description": "A concentric stronghold with a large garrison."},
]
STRUCTURE_TYPES_BY_ID = {t["id"]: t for t in STRUCTURE_TYPES}

UNIT_TYPES = [
    {"id": "infantry", "name": "Infantry", "description": "Shield-bearing foot soldiers."},
    {"id": "cavalry", "name": "Cavalry", "description": "Fast mounted riders."},
    {"id": "ranged", "name": "Ranged", "description": "Archers and slingers."},
]
UNIT_IDS = [u["id"] for u in UNIT_TYPES]

FORMATIONS = [
    {"id": "line", "name": "Line", "description": "Wide front, shallow depth."},
    {"id": "column", "name": "Column", "description": "Narrow and deep, suited to marching."},
    {"id": "wedge", "name": "Wedge", "description": "Pointed spearhead formation."},
    {"id": "square", "name": "Square", "description": "Compact all-round formation."},
]
FORMATIONS_BY_ID = {f["id"]: f for f in FORMATIONS}


def seed_state():
    """Fresh mutable state: empires, structures and armies."""
    return {
        "tick": 0,
        "empires": [dict(e) for e in EMPIRES],
        "structures": [
            {"id": "s1", "name": "Ironhold Castle", "type_id": "stone_castle", "empire_id": "valdoran",
             "region_id": "aldermoor", "x": 210.0, "y": 140.0, "durability": 300},
            {"id": "s2", "name": "Fort Redwater", "type_id": "palisade_fort", "empire_id": "kharesh",
             "region_id": "thornwood", "x": 780.0, "y": 560.0, "durability": 100},
        ],
        "armies": [
            {"id": "a1", "name": "First Vanguard", "empire_id": "valdoran", "region_id": "aldermoor",
             "structure_id": "s1", "units": {"infantry": 120, "cavalry": 40, "ranged": 60},
             "formation_id": "line", "x": 210.0, "y": 140.0, "order": None},
            {"id": "a2", "name": "Riverguard", "empire_id": "kharesh", "region_id": "thornwood",
             "structure_id": "s2", "units": {"infantry": 80, "cavalry": 0, "ranged": 40},
             "formation_id": "square", "x": 780.0, "y": 560.0, "order": None},
        ],
        "next_structure": 3,
        "next_army": 3,
    }


def _scatter(polygon, count, seed, min_gap, avoid):
    """Pick up to `count` points well inside polygon, away from `avoid` [(x, y, r)]."""
    rng = random.Random(seed)
    xs = [p[0] for p in polygon]
    ys = [p[1] for p in polygon]
    points = []
    for _ in range(count * 300):
        if len(points) >= count:
            break
        x = rng.uniform(min(xs), max(xs))
        y = rng.uniform(min(ys), max(ys))
        probes = [(x, y), (x + 14, y), (x - 14, y), (x, y + 14), (x, y - 14)]
        if not all(point_in_polygon(px, py, polygon) for px, py in probes):
            continue
        if any(distance(x, y, ax, ay) < r for ax, ay, r in avoid):
            continue
        if any(distance(x, y, px, py) < min_gap for px, py in points):
            continue
        points.append((x, y))
    return [{"x": round(x, 1), "y": round(y, 1), "s": round(rng.uniform(0.8, 1.3), 2)} for x, y in points]


def build_decor():
    glyphs = []
    for kind, region_id, count, gap, seed in (("peak", "stonereach", 22, 40, 11),
                                              ("tree", "thornwood", 45, 30, 22)):
        region = REGIONS_BY_ID[region_id]
        avoid = [(*region["anchor"], 65), (*region["label"], 55), (780, 560, 45)]
        for g in _scatter(region["polygon"], count, seed, gap, avoid):
            glyphs.append({"kind": kind, **g})
    rivers = [{"id": r["id"], "points": [list(p) for p in r["points"]]} for r in RIVERS]
    return {"rivers": rivers, "glyphs": glyphs}


DECOR = build_decor()
