import pytest

from kingsmarch import create_app
from kingsmarch.store import Store


@pytest.fixture
def store():
    return Store()


@pytest.fixture
def client(store):
    app = create_app(store)
    app.testing = True
    return app.test_client()
