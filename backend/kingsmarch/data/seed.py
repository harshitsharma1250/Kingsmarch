"""Mock starting state: two empires, one fortress and one army each."""

EMPIRES = [
    {"id": "valdoran", "name": "Valdoran Dominion", "color": "#b5483a", "treasury": 1500},
    {"id": "kharesh", "name": "Kharesh League", "color": "#3f6fa8", "treasury": 1800},
]


def seed_state():
    """Fresh mutable state. Every call returns new objects."""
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
