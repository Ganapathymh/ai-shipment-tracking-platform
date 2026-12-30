from contextlib import nullcontext
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from openai import OpenAIError

import api
from policy_index import build_policy_index, load_policy_embeddings
from read_documents import load_policy_chunks
from semantic_search import GeneratedPolicyAnswer, chunk_embedding_text

QUESTION = "When should I notify a customer that their shipment is a day late?"


@pytest.fixture
def client(monkeypatch, tmp_path):
    # Each test gets its own cache location, separate from the real index file.
    monkeypatch.setattr(api, "POLICY_INDEX_PATH", tmp_path / "policy_embeddings.json")
    with TestClient(api.app) as test_client:
        yield test_client


@pytest.fixture
def provider(monkeypatch):
    chunks = load_policy_chunks()
    # Index 0 is the question in the batch. Policy chunk positions begin at 1.
    expected_index = next(
        index
        for index, chunk in enumerate(chunks, start=1)
        if chunk["filename"] == "shipment-delay-notification.md"
        and chunk["section_heading"] == "## Notification and follow-up"
    )
    # Pick fake vectors that make the desired delay passage the best match.
    embeddings = Mock(return_value=SimpleNamespace(data=[
        SimpleNamespace(
            index=index,
            embedding=[1.0, 0.0] if index in (0, expected_index) else [0.0, 1.0],
        )
        for index in range(len(chunks) + 1)
    ]))
    # Return a known answer so this test checks the wiring without asking OpenAI to write.
    generate = Mock(return_value=SimpleNamespace(
        status="completed",
        output_parsed=GeneratedPolicyAnswer(
            answer="Notify the customer within two business hours of verification."
        ),
    ))
    fake = SimpleNamespace(
        embeddings=SimpleNamespace(create=embeddings),
        responses=SimpleNamespace(parse=generate),
    )
    factory = Mock(return_value=nullcontext(fake))
    # Inject the fake client where the route would normally create a live client.
    monkeypatch.setattr(api, "get_policy_client", factory)
    return fake, factory


# Verify the answer, citation, and model inputs when there is no saved index.
def test_policy_answer_has_retrieved_source(client, provider):
    fake, _ = provider
    response = client.post("/policy/ask", json={"question": QUESTION})

    assert response.status_code == 200
    assert response.headers["X-Policy-Embedding-Mode"] == "live-batch"
    assert response.json() == {
        "answer": "Notify the customer within two business hours of verification.",
        "source": {
            "filename": "shipment-delay-notification.md",
            "section_heading": "## Notification and follow-up",
        },
    }
    # The live batch should contain the question followed by every current policy chunk.
    batch = fake.embeddings.create.call_args.kwargs["input"]
    assert batch == [QUESTION, *(chunk_embedding_text(chunk) for chunk in load_policy_chunks())]
    fake.responses.parse.assert_called_once()
    instructions = fake.responses.parse.call_args.kwargs["instructions"]
    assert "include when counting starts" in instructions
    assert "list every required step that applies" in instructions
    # Confirm generation received the question and evidence from the chosen chunk.
    prompt = fake.responses.parse.call_args.kwargs["input"]
    assert QUESTION in prompt and "within two business hours of verification" in prompt


# A null model answer should become a helpful message with no citation.
def test_policy_answer_abstains_without_source(client, provider):
    fake, _ = provider
    fake.responses.parse.return_value.output_parsed = GeneratedPolicyAnswer(answer=None)

    response = client.post("/policy/ask", json={"question": "What is our laptop policy?"})

    assert response.status_code == 200
    assert response.json() == {
        "answer": "I couldn't find enough information in the policy documents.",
        "source": None,
    }


# A blank question should fail validation before the client is created.
def test_policy_rejects_whitespace_question(client, provider):
    _, factory = provider
    response = client.post("/policy/ask", json={"question": "  "})

    assert response.status_code == 422
    factory.assert_not_called()


# With no available policy text, the route should report the problem before spending a request.
def test_missing_policies_skip_provider(client, provider, monkeypatch):
    _, factory = provider
    monkeypatch.setattr(api, "load_policy_chunks", lambda: [])

    response = client.post("/policy/ask", json={"question": QUESTION})

    assert response.status_code == 503
    assert response.json() == {"detail": "Policy documents unavailable"}
    factory.assert_not_called()


# An embedding error stops the flow before generation and produces a standard error body.
def test_provider_error_returns_generic_error(client, provider):
    fake, _ = provider
    fake.embeddings.create.side_effect = OpenAIError("provider details")

    response = client.post("/policy/ask", json={"question": QUESTION})

    assert response.status_code == 503
    assert response.json() == {"detail": "Policy answer unavailable"}
    fake.responses.parse.assert_not_called()


# An incomplete model response should not be presented as an answer.
def test_incomplete_generation_returns_generic_error(client, provider):
    fake, _ = provider
    fake.responses.parse.return_value.status = "incomplete"

    response = client.post("/policy/ask", json={"question": QUESTION})

    assert response.status_code == 503
    assert response.json() == {"detail": "Policy answer unavailable"}


# Force a bare number and check that the response shows the policy rule with its timing.
def test_bare_number_answer_returns_the_policy_excerpt(client, provider):
    fake, _ = provider
    chunks = load_policy_chunks()
    container_index = next(
        index
        for index, chunk in enumerate(chunks, start=1)
        if chunk["filename"] == "container-free-time.md"
        and chunk["section_heading"] == "## Free-time rules for the demo service"
    )
    for item in fake.embeddings.create.return_value.data:
        item.embedding = [1.0, 0.0] if item.index in (0, container_index) else [0.0, 1.0]
    fake.responses.parse.return_value.output_parsed = GeneratedPolicyAnswer(answer="3")

    response = client.post("/policy/ask", json={
        "question": "How many days do I have to return an empty import container after pickup?",
    })

    assert response.status_code == 200
    result = response.json()
    assert "three calendar days starting on the day after pickup" in result["answer"]
    assert result["source"] == {
        "filename": "container-free-time.md",
        "section_heading": "## Free-time rules for the demo service",
    }


def test_policy_index_reuses_saved_embeddings_for_each_question(client, provider):
    fake, _ = provider
    chunks = load_policy_chunks()
    original_items = fake.embeddings.create.return_value.data
    # The index builder sends chunks alone, so remove the question vector and shift positions.
    fake.embeddings.create.return_value = SimpleNamespace(data=[
        SimpleNamespace(index=item.index - 1, embedding=item.embedding)
        for item in original_items[1:]
    ])

    build_policy_index(fake, chunks, api.POLICY_INDEX_PATH)

    assert api.POLICY_INDEX_PATH.is_file()
    assert fake.embeddings.create.call_args.kwargs["input"] == [
        chunk_embedding_text(chunk) for chunk in chunks
    ]

    # Start recording fresh calls now that the policy vectors are saved.
    fake.embeddings.create.reset_mock(return_value=True)
    fake.embeddings.create.return_value = SimpleNamespace(data=[original_items[0]])
    questions = [QUESTION, "When do we tell a customer their ETA slipped a full day?"]
    for question in questions:
        response = client.post("/policy/ask", json={"question": question})
        assert response.status_code == 200
        assert response.headers["X-Policy-Embedding-Mode"] == "saved-index"
        assert response.json()["source"]["filename"] == "shipment-delay-notification.md"
    # Each live-style request should send only its question to the fake embedding service.
    assert [call.kwargs["input"] for call in fake.embeddings.create.call_args_list] == [
        [question] for question in questions
    ]


# Confirm that edited policy text or broken JSON prevents reuse of the saved vectors.
def test_policy_index_ignores_stale_or_invalid_saved_vectors(tmp_path):
    chunks = load_policy_chunks()[:1]
    path = tmp_path / "policy_embeddings.json"
    fake = SimpleNamespace(embeddings=SimpleNamespace(create=Mock(return_value=SimpleNamespace(
        data=[SimpleNamespace(index=0, embedding=[1.0, 0.0])]
    ))))
    build_policy_index(fake, chunks, path)
    assert load_policy_embeddings(chunks, path) == [[1.0, 0.0]]
    edited = [{**chunks[0], "text": "Updated policy text."}]
    assert load_policy_embeddings(edited, path) is None
    path.write_text("{broken", encoding="utf-8")
    assert load_policy_embeddings(chunks, path) is None
