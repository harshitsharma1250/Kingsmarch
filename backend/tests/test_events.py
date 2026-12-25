from kingsmarch import data, services


def texts(store):
    return [e["text"] for e in store.events]


def test_actions_are_logged(store):
    services.place_structure(store, "valdoran", "palisade_fort", 350, 120, "Hawk's Rest")
    services.create_army(store, "valdoran", "s1", "Scouts", {"cavalry": 10}, "column")
    army = services.move_army(store, "valdoran", "a1", "stonereach")
    services.advance(store, 100)
    services.disband_army(store, "valdoran", "a3")
    log = texts(store)
    assert "Valdoran Dominion built Hawk's Rest in Aldermoor." in log
    assert any("raised Scouts (10 units)" in t for t in log)
    assert any("First Vanguard marches from Aldermoor to Stonereach" in t for t in log)
    assert "First Vanguard arrived in Stonereach." in log
    assert "Scouts was disbanded." in log
    assert army["region_id"] == "stonereach"


def test_rejected_actions_are_not_logged(store):
    try:
        services.place_structure(store, "valdoran", "palisade_fort", 700, 500)
    except services.ServiceError:
        pass
    assert store.events == []


def test_log_is_capped():
    from kingsmarch.store import Store
    from kingsmarch.services.events import record
    s = Store()
    for i in range(data.MAX_EVENTS + 20):
        record(s, "event %d" % i)
    assert len(s.events) == data.MAX_EVENTS
    assert s.events[-1]["text"] == "event %d" % (data.MAX_EVENTS + 19)
    assert s.events[0]["text"] == "event 20"


def test_snapshot_lists_newest_first_with_tick(store):
    services.advance(store, 2)
    services.place_structure(store, "valdoran", "palisade_fort", 350, 120)
    services.move_army(store, "valdoran", "a1", "stonereach")
    events = services.snapshot(store)["events"]
    assert "marches" in events[0]["text"] and "built" in events[1]["text"]
    assert events[0]["tick"] == 2


def test_reset_clears_the_log(client):
    client.post("/api/armies/a1/move", json={"empire_id": "valdoran", "region_id": "stonereach"})
    assert client.get("/api/world").get_json()["events"]
    assert client.post("/api/reset").get_json()["world"]["events"] == []
