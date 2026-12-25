"""Event log: a short, capped history of what happened and when."""
from .. import data


def record(store, text):
    store.events.append({"tick": store.tick, "text": text})
    del store.events[:-data.MAX_EVENTS]
