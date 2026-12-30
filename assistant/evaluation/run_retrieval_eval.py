"""Measure whether search picks the expected policy chunk before answer generation."""

import json

from dotenv import load_dotenv
from openai import OpenAI, OpenAIError

from policy_index import POLICY_INDEX_PATH, load_policy_embeddings
from read_documents import load_policy_chunks
from evaluation.run_rag_eval import CASES_PATH, EvaluationCase
from semantic_search import (
    PolicyChunk,
    best_match,
    chunk_embedding_text,
    embed_texts,
    score_embeddings,
)


def evaluate_retrieval(
    client: OpenAI,
    cases: list[EvaluationCase],
    chunks: list[PolicyChunk],
    policy_embeddings: list[list[float]] | None,
) -> int:
    # A question without policy evidence belongs in the separate no-answer evaluation.
    supported = []
    for case in cases:
        expected = case["expected_source"]
        if expected is None:
            continue

        matches = [
            chunk for chunk in chunks
            if chunk["filename"] == expected["filename"]
            and chunk["section_heading"] == expected["section_heading"]
        ]
        if len(matches) != 1:
            raise ValueError(f"{case['id']} needs a label that identifies exactly one policy chunk.")
        supported.append((case, matches[0]))

    if not supported:
        raise ValueError("No questions with expected policy evidence were found.")

    # Embed all the questions in one call and reuse the saved policy vectors when possible.
    questions = [case["question"].strip() for case, _ in supported]
    if policy_embeddings is None:
        inputs = questions + [chunk_embedding_text(chunk) for chunk in chunks]
        vectors = embed_texts(client, inputs)
        question_vectors = vectors[:len(questions)]
        policy_embeddings = vectors[len(questions):]
    else:
        question_vectors = embed_texts(client, questions)

    hits = 0
    for (case, expected_chunk), vector in zip(supported, question_vectors, strict=True):
        winner = best_match(score_embeddings(vector, chunks, policy_embeddings))
        hit = winner == expected_chunk
        hits += int(hit)

        print(f"{'PASS' if hit else 'FAIL'}: {case['id']}")
        print(f"  Expected: {expected_chunk['filename']} / {expected_chunk['section_heading']}")
        print(f"  Retrieved: {winner['filename']} / {winner['section_heading']}")

    # With one result per question, precision@1 is the share of correct top results.
    print(f"\nPrecision@1: {hits}/{len(supported)} ({hits / len(supported):.1%})")
    return 0 if hits == len(supported) else 1


def main() -> int:
    try:
        cases = json.loads(CASES_PATH.read_text(encoding="utf-8"))
        chunks = load_policy_chunks()
        policy_embeddings = load_policy_embeddings(chunks)
        load_dotenv(POLICY_INDEX_PATH.with_name(".env"))
        with OpenAI(timeout=25.0, max_retries=0) as client:
            return evaluate_retrieval(client, cases, chunks, policy_embeddings)
    except (OSError, ValueError) as error:
        print(f"FAIL: {error}")
    except OpenAIError:
        print("FAIL: Could not get question embeddings from OpenAI.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
