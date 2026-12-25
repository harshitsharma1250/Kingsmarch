"""Hand-written map geometry for the four fictional regions.

Four regions are laid out as a 2x2 grid with jagged shared borders. Adjacency
forms a ring: aldermoor - stonereach - thornwood - silverrun.
"""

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
