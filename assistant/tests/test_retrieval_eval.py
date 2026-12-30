"""Offline checks for the retrieval evaluation and the shared ranking code."""

import json
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from read_documents import DOCUMENTS_DIR, load_policy_chunks
from evaluation.run_rag_eval import CASES_PATH
from evaluation.run_retrieval_eval import evaluate_retrieval


@pytest.fixture
def data():
    cases = json.loads(CASES_PATH.read_text(encoding="utf-8"))
    chunks = load_policy_chunks()
    sources = [case["expected_source"] for case in cases if case["expected_source"]]
    vectors = [
        [
            float(chunk["filename"] == source["filename"]
                  and chunk["section_heading"] == source["section_heading"])
            for source in sources
        ]
        for chunk in chunks
    ]
    return cases, chunks, vectors


def question_vectors(cases):
    supported = [case for case in cases if case["expected_source"]]
    return [
        [float(index == position) for position in range(len(supported))]
        for index in range(len(supported))
    ]


def fake_client(vectors):
    data = [SimpleNamespace(index=index, embedding=vector) for index, vector in enumerate(vectors)]
    return SimpleNamespace(
        embeddings=SimpleNamespace(create=Mock(return_value=SimpleNamespace(data=data)))
    )


@pytest.mark.parametrize("saved", [True, False])
def test_retrieval_reports_perfect_top_chunk_matches(data, saved, capsys):
    cases, chunks, policy_vectors = data
    questions = question_vectors(cases)
    assert len(questions) == 5
    client = fake_client(questions if saved else questions + policy_vectors)

    assert evaluate_retrieval(client, cases, chunks, policy_vectors if saved else None) == 0

    client.embeddings.create.assert_called_once()
    inputs = client.embeddings.create.call_args.kwargs["input"]
    assert inputs[:len(questions)] == [case["question"] for case in cases if case["expected_source"]]
    assert len(inputs) == (len(questions) if saved else len(questions) + len(chunks))
    output = capsys.readouterr().out
    assert "Precision@1: 5/5 (100.0%)" in output
    assert "unsupported-laptop-policy" not in output


def test_retrieval_reports_the_wrong_top_chunk(data, capsys):
    cases, chunks, vectors = data
    questions = question_vectors(cases)
    questions[1] = questions[0]
    client = fake_client(questions)

    assert evaluate_retrieval(client, cases, chunks, vectors) == 1
    output = capsys.readouterr().out
    assert "FAIL: carton-shortage" in output
    assert "Expected: warehouse-receiving.md / ## Example" in output
    assert "Retrieved: shipment-delay-notification.md / ## Notification and follow-up" in output
    assert "Precision@1: 4/5 (80.0%)" in output


def test_retrieval_rejects_ambiguous_labels_before_calling_provider(data):
    cases, chunks, vectors = data
    label = cases[0]["expected_source"]
    duplicate = next(chunk for chunk in chunks if all(chunk[key] == value for key, value in label.items()))
    client = fake_client([])

    with pytest.raises(ValueError, match="shipment-delay needs a label"):
        evaluate_retrieval(client, cases, chunks + [duplicate], vectors + [vectors[0]])
    client.embeddings.create.assert_not_called()


def test_superseded_policy_is_skipped_before_chunking():
    old_policy = DOCUMENTS_DIR / "container-free-time-2024.md"
    assert old_policy.is_file()

    chunks = load_policy_chunks()
    filenames = {chunk["filename"] for chunk in chunks}

    assert old_policy.name not in filenames
    assert "container-free-time.md" in filenames
