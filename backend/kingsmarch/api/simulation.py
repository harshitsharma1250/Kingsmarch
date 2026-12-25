from flask import Blueprint, jsonify, request

from .. import services
from .helpers import get_store

bp = Blueprint("simulation", __name__)


@bp.post("/sim/tick")
def post_tick():
    store = get_store()
    body = request.get_json(silent=True)
    steps = body.get("steps", 1) if isinstance(body, dict) else 1
    with store.lock:
        services.advance(store, steps)
        return jsonify({"world": services.snapshot(store)})
