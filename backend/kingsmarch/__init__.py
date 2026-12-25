from flask import Flask, jsonify, request
from werkzeug.exceptions import HTTPException

from .api import bp
from .store import Store


def create_app(store=None):
    app = Flask(__name__)
    app.extensions["store"] = store or Store()
    app.register_blueprint(bp)

    @app.errorhandler(HTTPException)
    def http_error(err):
        if request.path.startswith("/api"):
            return jsonify({"error": err.description}), err.code
        return err

    return app
