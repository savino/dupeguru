import os
import pytest
from fastapi.testclient import TestClient
from web.server import app, core_app


@pytest.fixture
def client():
    # Reset the core app's directories before each test
    core_app.directories._dirs = []
    yield TestClient(app)


def test_status(client):
    response = client.get("/status")
    assert response.status_code == 200
    data = response.json()
    assert data["app_name"] == "dupeGuru"
    assert data["app_mode"] == "STANDARD"
    assert data["directories"] == []
    assert data["results_count"] == 0


def test_add_and_get_directories(client):
    # Add a directory
    response = client.post("/directories", json={"path": "/tmp"})
    assert response.status_code == 200
    assert response.json() == {"message": "Directory '/tmp' added."}

    # Get directories
    response = client.get("/directories")
    assert response.status_code == 200
    assert response.json() == {"directories": ["/tmp"]}


def test_remove_directory(client):
    # Add a directory to remove
    os.makedirs("/tmp/to_remove", exist_ok=True)
    client.post("/directories", json={"path": "/tmp/to_remove"})

    # Remove the directory
    response = client.request("DELETE", "/directories", json={"path": "/tmp/to_remove"})
    assert response.status_code == 200
    assert response.json() == {"message": "Directory '/tmp/to_remove' removed."}

    # Verify it's gone
    response = client.get("/directories")
    assert response.status_code == 200
    assert "/tmp/to_remove" not in response.json()["directories"]
