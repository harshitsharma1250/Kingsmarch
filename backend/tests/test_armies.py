import pytest

from kingsmarch import services
from kingsmarch.services import ServiceError


def make(store, **overrides):
    args = dict(empire_id="valdoran", structure_id="s1", name="Test Host",
                units={"infantry": 10, "cavalry": 5, "ranged": 5}, formation_id="wedge")
    args.update(overrides)
    return services.create_army(store, **args)


def test_create_army(store):
    army = make(store)
    assert army["region_id"] == "aldermoor"
    assert army["structure_id"] == "s1"
    assert services.army_total(army) == 20
    assert (army["x"], army["y"]) == (210.0, 140.0)


def test_missing_unit_category_defaults_to_zero(store):
    army = make(store, units={"infantry": 3})
    assert army["units"] == {"infantry": 3, "cavalry": 0, "ranged": 0}


@pytest.mark.parametrize("units", [
    {"infantry": 0, "cavalry": 0, "ranged": 0},
    {},
    {"infantry": -1, "cavalry": 5},
    {"infantry": 1.5},
    {"infantry": "10"},
    {"infantry": True},
    {"infantry": 5, "dragons": 1},
    [10, 5, 5],
    None,
])
def test_invalid_unit_counts_rejected(store, units):
    with pytest.raises(ServiceError) as err:
        make(store, units=units)
    assert err.value.status == 400
    assert len(store.armies) == 2


def test_capacity_boundary(store):
    # Ironhold holds 500; First Vanguard already stations 220.
    with pytest.raises(ServiceError):
        make(store, units={"infantry": 281})
    army = make(store, units={"infantry": 280})
    assert services.army_total(army) == 280
    with pytest.raises(ServiceError):
        make(store, units={"infantry": 1})


def test_create_army_ownership_and_lookup(store):
    with pytest.raises(ServiceError) as err:
        make(store, empire_id="kharesh")
    assert err.value.status == 403
    with pytest.raises(ServiceError) as err:
        make(store, structure_id="s99")
    assert err.value.status == 404
    with pytest.raises(ServiceError) as err:
        make(store, empire_id="nobody")
    assert err.value.status == 404


@pytest.mark.parametrize("name", ["", "   ", None, 5, "x" * 41])
def test_invalid_army_name(store, name):
    with pytest.raises(ServiceError):
        make(store, name=name)


def test_unknown_formation_rejected(store):
    with pytest.raises(ServiceError):
        make(store, formation_id="phalanx")


def test_move_to_connected_owned_region(store):
    army = services.move_army(store, "valdoran", "a1", "stonereach")
    assert army["order"]["to_region"] == "stonereach"
    assert army["structure_id"] is None


def test_move_rejections(store):
    cases = [
        ("valdoran", "a1", "silverrun", 403),    # connected but owned by kharesh
        ("valdoran", "a1", "thornwood", 400),    # not connected
        ("valdoran", "a1", "aldermoor", 400),    # already there
        ("valdoran", "a1", "atlantis", 404),
        ("valdoran", "a9", "stonereach", 404),
        ("kharesh", "a1", "stonereach", 403),    # not their army
        ("valdoran", "a1", 7, 400),
    ]
    for empire, army, region, status in cases:
        with pytest.raises(ServiceError) as err:
            services.move_army(store, empire, army, region)
        assert err.value.status == status, (empire, army, region)
    assert store.armies["a1"]["order"] is None


def test_cannot_reissue_move_while_marching(store):
    services.move_army(store, "valdoran", "a1", "stonereach")
    with pytest.raises(ServiceError) as err:
        services.move_army(store, "valdoran", "a1", "aldermoor")
    assert err.value.status == 409


def test_api_army_flow(client):
    ok = client.post("/api/armies", json={
        "empire_id": "valdoran", "structure_id": "s1", "name": "Api Host",
        "units": {"infantry": 10}, "formation_id": "line"})
    assert ok.status_code == 201
    army_id = ok.get_json()["army"]["id"]
    moved = client.post("/api/armies/%s/move" % army_id, json={"empire_id": "valdoran", "region_id": "stonereach"})
    assert moved.status_code == 200
    assert moved.get_json()["army"]["status"] == "moving"
    bad = client.post("/api/armies/%s/move" % army_id, json={"empire_id": "valdoran", "region_id": "silverrun"})
    assert bad.status_code == 409
    junk = client.post("/api/armies", data="not json", content_type="text/plain")
    assert junk.status_code == 400
