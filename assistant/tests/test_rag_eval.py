import io
import json
from urllib.error import HTTPError

import pytest

from evaluation import run_rag_eval

# These are representative responses. No test contacts OpenAI or the local server.
ANSWERS = {
    "shipment-delay": (
        "When the confirmed ETA moves at least 24 hours later, notify the customer "
        "within two business hours of verification."
    ),
    "carton-shortage": (
        "Receive 26 cartons, record a shortage of two, and notify Inventory Control within one hour."
    ),
    "unsupported-laptop-policy": "I couldn't find enough information in the policy documents.",
    "empty-container-return": "You have 3 calendar days, starting on the day after pickup.",
    "export-booking-vgm": "Submit VGM by 16:00 GST one business day before departure.",
    "cargo-claim-packet": (
        "Send the shipment reference, signed delivery receipt, packing list, photos, "
        "affected quantities, and estimated loss with any available invoices."
    ),
}


@pytest.fixture
def fake_api(monkeypatch):
    cases = json.loads(run_rag_eval.CASES_PATH.read_text(encoding="utf-8"))
    responses = {case["id"]: {
        "answer": ANSWERS[case["id"]],
        "source": case["expected_source"],
    } for case in cases}
    case_by_question = {case["question"]: case["id"] for case in cases}
    requests = []

    def respond(request, timeout):
        assert request.full_url == run_rag_eval.API_URL
        assert request.get_method() == "POST"
        body = json.loads(request.data)
        # The API gets the question. The saved expectations stay with the evaluator.
        assert body.keys() == {"question"}
        case_id = case_by_question[body["question"]]
        requests.append(case_id)
        payload = responses[case_id]
        if isinstance(payload, HTTPError):
            raise payload
        response = io.BytesIO(json.dumps(payload).encode("utf-8"))
        response.status = 200
        return response

    monkeypatch.setattr(run_rag_eval, "urlopen", respond)
    return responses, requests


def test_runs_all_six_cases_and_reports_total(fake_api, capsys):
    _, requests = fake_api

    assert run_rag_eval.main() == 0
    assert requests == list(ANSWERS)
    assert "Summary: 6/6 passed" in capsys.readouterr().out


def test_wrong_fact_fails_while_later_cases_still_run(fake_api, capsys):
    responses, requests = fake_api
    responses["shipment-delay"]["answer"] = "Notify within two calendar hours of verification."

    assert run_rag_eval.main() == 1
    output = capsys.readouterr().out
    assert "FAIL: Answer includes a two-business-hour deadline" in output
    assert "PASS: empty-container-return" in output
    assert requests == list(ANSWERS)
    assert "Summary: 5/6 passed" in output


@pytest.mark.parametrize("source", [{}, {"source": {"filename": "unrelated.md"}}])
def test_unsupported_question_requires_explicit_null_source(fake_api, capsys, source):
    responses, _ = fake_api
    responses["unsupported-laptop-policy"] = {
        "answer": ANSWERS["unsupported-laptop-policy"], **source,
    }

    assert run_rag_eval.main() == 1
    assert "FAIL: Source is null" in capsys.readouterr().out


def test_http_error_does_not_stop_other_cases(fake_api, capsys):
    responses, requests = fake_api
    responses["shipment-delay"] = HTTPError(run_rag_eval.API_URL, 503, "Unavailable", {}, None)

    assert run_rag_eval.main() == 1
    output = capsys.readouterr().out
    assert "FAIL: API returned HTTP 503." in output
    assert "FAIL: shipment-delay" in output
    assert requests == list(ANSWERS)


def test_carton_shortage_requires_all_applicable_steps(fake_api, capsys):
    responses, _ = fake_api
    responses["carton-shortage"]["answer"] = (
        "Notify Inventory Control within one hour of receiving the 26 cartons."
    )

    assert run_rag_eval.main() == 1
    output = capsys.readouterr().out
    assert "FAIL: Answer includes receipt of the 26 cartons" in output
    assert "FAIL: Answer includes recording a shortage of two" in output
    assert "PASS: Answer includes notification to Inventory Control" in output
    assert "PASS: Answer includes the one-hour deadline" in output
    assert "FAIL: carton-shortage" in output
    assert "Summary: 5/6 passed" in output
