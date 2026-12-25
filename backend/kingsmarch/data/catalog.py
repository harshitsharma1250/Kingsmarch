"""Predefined structure types, unit categories and formations."""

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
