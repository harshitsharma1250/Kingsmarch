from flask import Blueprint, jsonify

from .. import services
from .helpers import get_store

bp = Blueprint("world", __name__)


@bp.get("/world")
def get_world():
    store = get_store()
    with store.lock:
        return jsonify(services.snapshot(store))


@bp.post("/reset")
def post_reset():
    store = get_store()
    with store.lock:
        store.reset()
        return jsonify({"world": services.snapshot(store)})
