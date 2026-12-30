"""Run the saved RAG evaluation cases against the local FastAPI server."""

import json
import re
from pathlib import Path
from typing import TypedDict
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

CASES_PATH = Path(__file__).with_name("rag_eval_cases.json")
API_URL = "http://127.0.0.1:8001/policy/ask"


class EvaluationCase(TypedDict):
    id: str
    question: str
    expected_answer: str
    expected_source: dict[str, str] | None
    required_answer_phrases: dict[str, list[str]]


def normalize(text: str) -> str:
    # Treat punctuation, hyphens, and extra spaces alike. Keep whole words and numbers.
    return " ".join(re.findall(r"\w+", text.casefold()))


def run_case(case: EvaluationCase) -> bool:
    print(f"\nCase: {case['id']}")
    print(f"Question: {case['question']}")

    # Send just the question, exactly as Swagger does. The answer key stays local.
    request = Request(
        API_URL,
        data=json.dumps({"question": case["question"]}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=50) as response:
            status = response.status
            result = json.load(response)
    except HTTPError as error:
        print(f"FAIL: API returned HTTP {error.code}.")
        return False
    except (URLError, TimeoutError):
        print(f"FAIL: Could not reach the local API at {API_URL}.")
        return False
    except ValueError:
        print("FAIL: API response was not valid JSON.")
        return False

    if not isinstance(result, dict) or not isinstance(result.get("answer"), str):
        print("FAIL: API response has no answer text.")
        return False

    # Each group is a required fact. Any of its listed wordings is acceptable.
    # Spaces at the ends prevent '3 calendar days' from matching '13 calendar days'.
    answer = result["answer"]
    normalized_answer = f" {normalize(answer)} "
    checks = {"HTTP status is 200": status == 200}
    for fact, alternatives in case["required_answer_phrases"].items():
        checks[f"Answer includes {fact}"] = any(
            f" {normalize(phrase)} " in normalized_answer for phrase in alternatives
        )

    # An unsupported question should explicitly return null in the source field.
    source = result.get("source")
    expected_source = case["expected_source"]
    if expected_source is None:
        checks["Source is null"] = "source" in result and source is None
    else:
        checks["Source filename and section match"] = isinstance(source, dict) and all(
            source.get(field) == value for field, value in expected_source.items()
        )

    print(f"Expected answer: {case['expected_answer']}")
    print(f"Actual answer: {answer}")
    print(f"Actual source: {source}")
    for label, passed in checks.items():
        print(f"{'PASS' if passed else 'FAIL'}: {label}")

    return all(checks.values())


def main() -> int:
    # Read our local answer key once before sending any questions.
    try:
        cases: list[EvaluationCase] = json.loads(CASES_PATH.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        print("FAIL: Could not load rag_eval_cases.json.")
        return 1
    if not cases:
        print("FAIL: No evaluation cases found.")
        return 1

    passed_count = 0
    for case in cases:
        # Keep running the remaining questions if one answer or HTTP request fails.
        passed = run_case(case)
        print(f"{'PASS' if passed else 'FAIL'}: {case['id']}")
        passed_count += int(passed)

    print(f"\nSummary: {passed_count}/{len(cases)} passed")
    return 0 if passed_count == len(cases) else 1


if __name__ == "__main__":
    raise SystemExit(main())
