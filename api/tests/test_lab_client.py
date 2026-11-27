"""Method B: automated API tests with the FastAPI TestClient (no Uvicorn needed).

Run from the api/ folder:
    python -m pytest tests/test_lab_client.py -v
PostgreSQL must be running (the app reads the connection from api/.env).
"""
import pytest
from fastapi.testclient import TestClient

from app.main import app

_client = None


@pytest.fixture(scope="module", autouse=True)
def _start_client():
    global _client
    # raise_server_exceptions=False: an unhandled server error is returned as HTTP 500
    # (same as over the network) instead of being raised inside the test.
    with TestClient(app, raise_server_exceptions=False) as c:
        _client = c
        yield
    _client = None


def call(method, path, **kwargs):
    return _client.request(method, path, **kwargs)


import pytest

# ---- Shared test data (identical in both files) ----
MISSING_ID = "00000000-0000-4000-8000-000000000000"  # valid UUID that does not exist
EQUIPMENT_FIELDS = {
    "equipment_id", "official_inventory_number", "internal_lab_number", "name",
    "brand", "model", "location", "operational_status",
}
ROLE_FIELDS = {"role_id", "name", "description"}
SEEDED_ROLES = {"Administrator", "Laboratory Staff", "Coordinator", "Student"}
VALID_STATUSES = {
    "Operational", "Under Maintenance", "Out of Service",
    "Reserved", "Pending Inspection", "Retired",
}


@pytest.fixture(scope="module")
def equipment_id():
    """ID of an equipment record that already exists (the first one listed)."""
    r = call("GET", "/equipment")
    assert r.status_code == 200
    data = r.json()
    if not data:
        pytest.skip("The equipment table is empty")
    return data[0]["equipment_id"]


# ---------- FR-01: GET /equipment ----------
def test_list_equipment_ok_client():
    r = call("GET", "/equipment")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) > 0


def test_list_equipment_structure_client():
    r = call("GET", "/equipment")
    assert r.status_code == 200
    for item in r.json():
        assert set(item.keys()) == EQUIPMENT_FIELDS
        assert isinstance(item["equipment_id"], str)
        assert isinstance(item["name"], str) and item["name"]
        assert item["operational_status"] in VALID_STATUSES


# ---------- FR-02: GET /equipment/{id} ----------
def test_get_equipment_existing_client(equipment_id):
    r = call("GET", f"/equipment/{equipment_id}")
    assert r.status_code == 200
    body = r.json()
    assert body["equipment_id"] == equipment_id
    assert set(body.keys()) == EQUIPMENT_FIELDS


def test_get_equipment_not_found_client():
    # api-validation-rules.md: a missing resource must answer 404
    r = call("GET", f"/equipment/{MISSING_ID}")
    assert r.status_code == 404


def test_get_equipment_malformed_id_client():
    # A malformed id is a client error (4xx), never a server error (5xx)
    r = call("GET", "/equipment/not-a-uuid")
    assert r.status_code in (400, 404, 422)


# ---------- FR-04: PATCH /equipment/{id}/status ----------
def test_patch_status_not_found_client():
    # Safe: no row matches, so nothing is written to the database
    r = call("PATCH", f"/equipment/{MISSING_ID}/status",
             json={"operational_status": "Operational"})
    assert r.status_code == 404


# ---------- Roles: GET /roles ----------
def test_list_roles_client():
    r = call("GET", "/roles")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    for role in data:
        assert set(role.keys()) == ROLE_FIELDS
    assert SEEDED_ROLES.issubset({role["name"] for role in data})


# ---------- FR-03: datasheets ----------
def test_get_datasheets_existing_equipment_client(equipment_id):
    r = call("GET", f"/equipment/{equipment_id}/datasheets")
    assert r.status_code == 200
    body = r.json()
    assert body["equipment_id"] == equipment_id
    assert isinstance(body["datasheets"], list)
    for d in body["datasheets"]:
        assert {"document_name", "file_path"} <= set(d.keys())


def test_post_datasheet_missing_name_client(equipment_id):
    r = call("POST", f"/equipment/{equipment_id}/datasheets",
             json={"file_path": "/docs/example.pdf"})
    assert r.status_code in (400, 422)


# ---------- FR-07 / FR-08: input validation (requests are rejected, nothing is written) ----------
def test_post_equipment_empty_body_client():
    r = call("POST", "/equipment", json={})
    assert r.status_code in (400, 422)


def test_post_maintenance_empty_body_client(equipment_id):
    r = call("POST", f"/equipment/{equipment_id}/maintenance", json={})
    assert r.status_code in (400, 422)
