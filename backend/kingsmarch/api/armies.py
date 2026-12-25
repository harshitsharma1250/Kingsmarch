from flask import Blueprint, jsonify

from .. import services
from .helpers import get_store, json_body

bp = Blueprint("armies", __name__)


@bp.post("/armies")
def post_army():
    store, body = get_store(), json_body()
    with store.lock:
        army = services.create_army(
            store, body.get("empire_id"), body.get("structure_id"), body.get("name"),
            body.get("units"), body.get("formation_id"))
        return jsonify({"army": services.serialize_army(army), "world": services.snapshot(store)}), 201


@bp.post("/armies/<army_id>/move")
def post_move(army_id):
    store, body = get_store(), json_body()
    with store.lock:
        army = services.move_army(store, body.get("empire_id"), army_id, body.get("region_id"))
        return jsonify({"army": services.serialize_army(army), "world": services.snapshot(store)})


@bp.post("/armies/<army_id>/disband")
def post_disband(army_id):
    store, body = get_store(), json_body()
    with store.lock:
        army = services.disband_army(store, body.get("empire_id"), army_id)
        return jsonify({"army": services.serialize_army(army), "world": services.snapshot(store)})
