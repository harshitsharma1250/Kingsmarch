import pytest

from kingsmarch import services
from kingsmarch.services import ServiceError


def test_disband_removes_army_and_frees_capacity(store):
    services.disband_army(store, "valdoran", "a1")
    assert "a1" not in store.armies
    # Ironhold holds 500 and is now empty, so a full-size army fits.
    army = services.create_army(store, "valdoran", "s1", "Big Host", {"infantry": 500}, "line")
    assert army["units"]["infantry"] == 500


@pytest.mark.parametrize("empire,army,status", [
    ("kharesh", "a1", 403),
    ("valdoran", "a9", 404),
    ("nobody", "a1", 404),
])
def test_disband_rejections(store, empire, army, status):
    with pytest.raises(ServiceError) as err:
        services.disband_army(store, empire, army)
    assert err.value.status == status
    assert "a1" in store.armies


def test_cannot_disband_marching_army(store):
    services.move_army(store, "valdoran", "a1", "stonereach")
    with pytest.raises(ServiceError) as err:
        services.disband_army(store, "valdoran", "a1")
    assert err.value.status == 409


def test_api_disband(client):
    ok = client.post("/api/armies/a1/disband", json={"empire_id": "valdoran"})
    assert ok.status_code == 200
    assert all(a["id"] != "a1" for a in ok.get_json()["world"]["armies"])
    assert client.post("/api/armies/a1/disband", json={"empire_id": "valdoran"}).status_code == 404
