import pytest

from kingsmarch import services
from kingsmarch.services import ServiceError


def test_place_structure_in_owned_region(store):
    s = services.place_structure(store, "valdoran", "stone_castle", 350, 120)
    assert s["region_id"] == "aldermoor"
    assert s["durability"] == 300
    assert store.structures[s["id"]] is s
    assert store.empires["valdoran"]["treasury"] == 1000


def test_custom_name_is_used(store):
    s = services.place_structure(store, "valdoran", "palisade_fort", 350, 120, "Hawk's Rest")
    assert s["name"] == "Hawk's Rest"


@pytest.mark.parametrize("x,y,status", [
    (700, 500, 403),    # thornwood belongs to kharesh
    (-10, 50, 400),     # off the map
    (2000, 100, 400),
    (215, 145, 409),    # on top of Ironhold Castle
])
def test_invalid_locations_rejected(store, x, y, status):
    with pytest.raises(ServiceError) as err:
        services.place_structure(store, "valdoran", "palisade_fort", x, y)
    assert err.value.status == status
    assert store.empires["valdoran"]["treasury"] == 1500
    assert len(store.structures) == 2


def test_treasury_limit(store):
    services.place_structure(store, "valdoran", "grand_fortress", 350, 120)
    with pytest.raises(ServiceError) as err:
        services.place_structure(store, "valdoran", "grand_fortress", 100, 50)
    assert "Treasury" in err.value.message
    assert len(store.structures) == 3


@pytest.mark.parametrize("empire,type_id,x,y,status", [
    ("nobody", "palisade_fort", 350, 120, 404),
    ("valdoran", "moat", 350, 120, 400),
    ("valdoran", "palisade_fort", "350", 120, 400),
    ("valdoran", "palisade_fort", None, 120, 400),
    ("valdoran", "palisade_fort", float("nan"), 120, 400),
    ("valdoran", "palisade_fort", True, 120, 400),
    (["valdoran"], "palisade_fort", 350, 120, 400),
])
def test_malformed_requests_rejected(store, empire, type_id, x, y, status):
    with pytest.raises(ServiceError) as err:
        services.place_structure(store, empire, type_id, x, y)
    assert err.value.status == status


def test_api_place_structure(client):
    ok = client.post("/api/structures", json={"empire_id": "valdoran", "type_id": "palisade_fort", "x": 350, "y": 120})
    assert ok.status_code == 201
    assert ok.get_json()["structure"]["region_id"] == "aldermoor"
    bad = client.post("/api/structures", json={"empire_id": "valdoran", "type_id": "palisade_fort", "x": 700, "y": 500})
    assert bad.status_code == 403
    assert "error" in bad.get_json()
