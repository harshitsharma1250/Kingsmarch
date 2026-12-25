from flask import Flask, jsonify, request
from werkzeug.exceptions import HTTPException

from . import api
from .services import ServiceError
from .store import Store


def create_app(store=None):
    app = Flask(__name__)
    app.extensions["store"] = store or Store()
    api.register(app)

    @app.errorhandler(ServiceError)
    def service_error(err):
        return jsonify({"error": err.message}), err.status

    @app.errorhandler(HTTPException)
    def http_error(err):
        if request.path.startswith("/api"):
            return jsonify({"error": err.description}), err.code
        return err

    return app
