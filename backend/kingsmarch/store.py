"""In-memory state holder.

Stands in for a database in this prototype: state lives only as long as the
process does. Persistence is a later task and would replace this module only.
"""
import threading

from . import data


class Store:
    def __init__(self):
        self.lock = threading.RLock()
        self.reset()

    def reset(self):
        seed = data.seed_state()
        self.tick = seed["tick"]
        self.empires = {e["id"]: e for e in seed["empires"]}
        self.structures = {s["id"]: s for s in seed["structures"]}
        self.armies = {a["id"]: a for a in seed["armies"]}
        self.next_structure = seed["next_structure"]
        self.next_army = seed["next_army"]
        self.events = []
