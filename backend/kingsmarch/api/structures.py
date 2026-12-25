from flask import Blueprint, jsonify

from .. import services
from .helpers import get_store, json_body

bp = Blueprint("structures", __name__)


@bp.post("/structures")
def post_structure():
    store, body = get_store(), json_body()
    with store.lock:
        structure = services.place_structure(
            store, body.get("empire_id"), body.get("type_id"), body.get("x"), body.get("y"), body.get("name"))
        return jsonify({"structure": structure, "world": services.snapshot(store)}), 201
