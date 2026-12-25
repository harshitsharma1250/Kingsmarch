import math

import pytest

from kingsmarch import data, services
from kingsmarch.services import ServiceError
from kingsmarch.store import Store


def test_tick_counter_advances(store):
    services.advance(store, 3)
    services.advance(store)
    assert store.tick == 4


def test_idle_armies_do_not_move(store):
    services.advance(store, 10)
    assert (store.armies["a1"]["x"], store.armies["a1"]["y"]) == (210.0, 140.0)


def test_army_progress_per_tick(store):
    army = services.move_army(store, "valdoran", "a1", "stonereach")
    total = army["order"]["distance"]
    services.advance(store)
    out = services.serialize_army(army)
    assert out["status"] == "moving"
    assert out["progress"] == pytest.approx(data.MOVE_SPEED / total, abs=1e-3)
    assert 210 < out["x"] < 750


def test_army_arrives_after_expected_ticks(store):
    army = services.move_army(store, "valdoran", "a1", "stonereach")
    needed = math.ceil(army["order"]["distance"] / data.MOVE_SPEED)
    services.advance(store, needed - 1)
    assert army["order"] is not None
    services.advance(store)
    assert army["order"] is None
    assert army["region_id"] == "stonereach"
    assert (army["x"], army["y"]) == data.REGIONS_BY_ID["stonereach"]["anchor"]
    # Free to receive another order once arrived.
    services.move_army(store, "valdoran", "a1", "aldermoor")


def test_simulation_is_deterministic():
    snapshots = []
    for _ in range(2):
        s = Store()
        services.move_army(s, "valdoran", "a1", "stonereach")
        services.move_army(s, "kharesh", "a2", "silverrun")
        services.advance(s, 7)
        snapshots.append(services.snapshot(s))
    assert snapshots[0] == snapshots[1]


def test_batched_and_single_steps_agree():
    a, b = Store(), Store()
    for s in (a, b):
        services.move_army(s, "valdoran", "a1", "stonereach")
    services.advance(a, 9)
    for _ in range(9):
        services.advance(b)
    assert services.snapshot(a) == services.snapshot(b)


@pytest.mark.parametrize("steps", [0, -1, 101, 1.5, "2", None, True])
def test_invalid_steps_rejected(store, steps):
    with pytest.raises(ServiceError):
        services.advance(store, steps)
    assert store.tick == 0


def test_reset_restores_seed(client, store):
    client.post("/api/structures", json={"empire_id": "valdoran", "type_id": "palisade_fort", "x": 350, "y": 120})
    client.post("/api/armies/a1/move", json={"empire_id": "valdoran", "region_id": "stonereach"})
    client.post("/api/sim/tick", json={"steps": 5})
    world = client.post("/api/reset").get_json()["world"]
    assert world["tick"] == 0
    assert len(world["structures"]) == 2
    assert all(a["status"] == "idle" for a in world["armies"])
    assert {e["id"]: e["treasury"] for e in world["empires"]} == {"valdoran": 1500, "kharesh": 1800}


def test_world_snapshot_shape(client):
    world = client.get("/api/world").get_json()
    assert len(world["regions"]) == 4
    assert len(world["empires"]) == 2
    assert all(len(e["region_ids"]) == 2 for e in world["empires"])
    assert {r["terrain"] for r in world["regions"]} == {"plains", "mountains", "forest", "river"}
    assert len(world["structure_types"]) == 3


def test_api_tick_validation(client):
    assert client.post("/api/sim/tick", json={"steps": 2}).status_code == 200
    assert client.post("/api/sim/tick").status_code == 200
    assert client.post("/api/sim/tick", json={"steps": 0}).status_code == 400
    assert client.get("/api/nope").status_code == 404
