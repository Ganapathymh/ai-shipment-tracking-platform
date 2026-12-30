from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient

import api


# A fixture is setup that pytest supplies to tests by matching the parameter name.
@pytest.fixture
def client():
    # TestClient calls the FastAPI app in memory, without starting Uvicorn.
    with TestClient(api.app) as test_client:
        yield test_client


@pytest.fixture
def shipment_lookup(monkeypatch):
    # The fake data contains only ABC123, so it can also test missing IDs.
    shipments = {"ABC123": {"container_number": "ABC123", "status": "In Transit"}}
    lookup = Mock(side_effect=lambda number: shipments.get(number, {"error": "Container not found"}))
    # Replace the database lookup for this test. Pytest restores it afterward.
    monkeypatch.setattr(api, "get_shipment_status", lookup)
    return lookup


# A known ID returns the status and is passed unchanged to the lookup.
def test_shipment_status_returns_exact_match(client, shipment_lookup):
    response = client.get("/shipments/ABC123")

    assert response.status_code == 200
    assert response.json() == {"container_number": "ABC123", "status": "In Transit"}
    shipment_lookup.assert_called_once_with("ABC123")


# %20 is a space. FastAPI should reject it before calling the lookup.
def test_shipment_status_rejects_malformed_id(client, shipment_lookup):
    response = client.get("/shipments/ABC%20123")

    assert response.status_code == 422
    shipment_lookup.assert_not_called()


# Simulate a failed query and verify the client sees the API's 503 response.
def test_shipment_status_returns_service_unavailable(client, shipment_lookup):
    shipment_lookup.side_effect = None
    shipment_lookup.return_value = {"error": "Database operation failed"}

    response = client.get("/shipments/ABC123")

    assert response.status_code == 503
    assert response.json() == {"detail": "Shipment lookup unavailable"}


# ABC124 is well formed but missing. The call assertion confirms the lookup ran.
def test_missing_shipment(client, shipment_lookup):
    response = client.get("/shipments/ABC124")
    assert response.status_code == 404
    shipment_lookup.assert_called_once_with("ABC124")
