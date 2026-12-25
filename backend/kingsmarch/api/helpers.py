from flask import current_app, request

from ..services import ServiceError


def get_store():
    return current_app.extensions["store"]


def json_body():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        raise ServiceError("Request body must be a JSON object")
    return body
