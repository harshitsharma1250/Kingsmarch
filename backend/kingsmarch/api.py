"""HTTP layer: parses requests, calls services, returns JSON."""
from flask import Blueprint, current_app, jsonify, request

from . import services
from .services import ServiceError

bp = Blueprint("api", __name__, url_prefix="/api")


def _store():
    return current_app.extensions["store"]


def _body():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        raise ServiceError("Request body must be a JSON object")
    return body


@bp.errorhandler(ServiceError)
def service_error(err):
    return jsonify({"error": err.message}), err.status


@bp.get("/world")
def get_world():
    store = _store()
    with store.lock:
        return jsonify(services.snapshot(store))


@bp.post("/structures")
def post_structure():
    store, body = _store(), _body()
    with store.lock:
        structure = services.place_structure(
            store, body.get("empire_id"), body.get("type_id"), body.get("x"), body.get("y"), body.get("name"))
        return jsonify({"structure": structure, "world": services.snapshot(store)}), 201


@bp.post("/armies")
def post_army():
    store, body = _store(), _body()
    with store.lock:
        army = services.create_army(
            store, body.get("empire_id"), body.get("structure_id"), body.get("name"),
            body.get("units"), body.get("formation_id"))
        return jsonify({"army": services.serialize_army(army), "world": services.snapshot(store)}), 201


@bp.post("/armies/<army_id>/move")
def post_move(army_id):
    store, body = _store(), _body()
    with store.lock:
        army = services.move_army(store, body.get("empire_id"), army_id, body.get("region_id"))
        return jsonify({"army": services.serialize_army(army), "world": services.snapshot(store)})


@bp.post("/sim/tick")
def post_tick():
    store = _store()
    body = request.get_json(silent=True)
    steps = body.get("steps", 1) if isinstance(body, dict) else 1
    with store.lock:
        services.advance(store, steps)
        return jsonify({"world": services.snapshot(store)})


@bp.post("/reset")
def post_reset():
    store = _store()
    with store.lock:
        store.reset()
        return jsonify({"world": services.snapshot(store)})
