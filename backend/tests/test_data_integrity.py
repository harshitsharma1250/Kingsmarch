"""Sanity checks on the hand-written mock data, so edits to it cannot silently break the game."""
from kingsmarch import data
from kingsmarch.geometry import point_in_polygon


def test_region_ids_and_terrains_are_unique():
    assert len({r["id"] for r in data.REGIONS}) == 4
    assert len({r["terrain"] for r in data.REGIONS}) == 4


def test_neighbors_exist_and_are_symmetric():
    for region in data.REGIONS:
        assert region["id"] not in region["neighbors"]
        for other_id in region["neighbors"]:
            assert region["id"] in data.REGIONS_BY_ID[other_id]["neighbors"]


def test_each_empire_owns_two_regions():
    owners = [r["empire_id"] for r in data.REGIONS]
    for empire in data.EMPIRES:
        assert owners.count(empire["id"]) == 2


def test_polygons_stay_on_the_map_and_hold_their_anchors():
    for region in data.REGIONS:
        assert len(region["polygon"]) >= 3
        for x, y in region["polygon"]:
            assert 0 <= x <= data.MAP_WIDTH and 0 <= y <= data.MAP_HEIGHT
        assert point_in_polygon(*region["anchor"], region["polygon"]), region["id"]
        assert point_in_polygon(*region["label"], region["polygon"]), region["id"]


def test_seed_structures_and_armies_are_consistent():
    seed = data.seed_state()
    structures = {s["id"]: s for s in seed["structures"]}
    for s in structures.values():
        region = data.REGIONS_BY_ID[s["region_id"]]
        assert region["empire_id"] == s["empire_id"]
        assert point_in_polygon(s["x"], s["y"], region["polygon"])
        assert s["type_id"] in data.STRUCTURE_TYPES_BY_ID
    for a in seed["armies"]:
        home = structures[a["structure_id"]]
        assert home["empire_id"] == a["empire_id"]
        assert a["formation_id"] in data.FORMATIONS_BY_ID
        assert set(a["units"]) == set(data.UNIT_IDS)
        capacity = data.STRUCTURE_TYPES_BY_ID[home["type_id"]]["capacity"]
        assert sum(a["units"].values()) <= capacity


def test_seed_state_returns_fresh_objects():
    first, second = data.seed_state(), data.seed_state()
    first["empires"][0]["treasury"] = 0
    assert second["empires"][0]["treasury"] == 1500


def test_decor_lies_inside_regions():
    polygons = [r["polygon"] for r in data.REGIONS]
    assert data.DECOR["glyphs"]
    for g in data.DECOR["glyphs"]:
        assert any(point_in_polygon(g["x"], g["y"], p) for p in polygons)
    for river in data.DECOR["rivers"]:
        for x, y in river["points"]:
            assert 0 <= x <= data.MAP_WIDTH and 0 <= y <= data.MAP_HEIGHT


def test_catalog_values_are_positive_and_ids_unique():
    for t in data.STRUCTURE_TYPES:
        assert t["capacity"] > 0 and t["durability"] > 0 and t["cost"] > 0
    for table in (data.STRUCTURE_TYPES, data.UNIT_TYPES, data.FORMATIONS):
        assert len({row["id"] for row in table}) == len(table)
