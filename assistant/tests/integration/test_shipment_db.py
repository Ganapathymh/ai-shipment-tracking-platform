# These tests query a configured PostgreSQL test database and expect specific fixture rows.
from shipment_db import get_shipment_eta, get_shipment_status


# The test database should return the expected status for the known container.
def test_shipment_status():
    result = get_shipment_status("ABC123")

    assert result["container_number"] == "ABC123"
    assert result["status"] == "In Transit"

# An ID absent from the table should return the missing-record error.
def test_invalid_container():
    result = get_shipment_status("INVALID")

    assert result == {"error": "Container not found"}

# Verify the ETA value and the ISO date format returned by the lookup.
def test_shipment_eta():
    result = get_shipment_eta("ABC123")

    assert result["container_number"] == "ABC123"
    assert result["eta"] == "2026-11-10"


# The ETA lookup should report a missing row the same way the status lookup does.
def test_invalid_shipment_eta():
    result = get_shipment_eta("INVALID")

    assert result == {"error": "Container not found"}
