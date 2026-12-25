"""HTTP layer: parses requests, calls services, returns JSON."""
from . import armies, simulation, structures, world


def register(app):
    for module in (world, structures, armies, simulation):
        app.register_blueprint(module.bp, url_prefix="/api")
