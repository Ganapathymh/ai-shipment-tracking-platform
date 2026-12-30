from typing import Annotated

from fastapi import FastAPI, HTTPException, Path, Response
from openai import OpenAI, OpenAIError
from pydantic import BaseModel, StringConstraints

from shipment_db import get_shipment_status
from policy_index import POLICY_INDEX_PATH, load_policy_embeddings
from read_documents import load_policy_chunks
from semantic_search import PolicyAnswer, answer_policy_question

# This object holds the routes Uvicorn serves. The decorators below register them.
app = FastAPI()


# Swagger sends a JSON object with a message. Pydantic checks that it is a string.
class ChatRequest(BaseModel):
    message: str


@app.post("/chat")
def chat(request: ChatRequest):
    # Load the OpenAI chat agent when this route is used.
    from main import run_agent

    return {"answer": run_agent(request.message)}


# Defines the JSON returned by a successful shipment lookup. A status can be null.
class ShipmentStatus(BaseModel):
    container_number: str
    status: str | None


# FastAPI takes container_number from the URL and checks the Path rules below.
@app.get("/shipments/{container_number}")
def shipment_status(
    container_number: Annotated[str, Path(min_length=1, max_length=32, pattern=r"^[A-Za-z0-9]+$")],
) -> ShipmentStatus:
    result = get_shipment_status(container_number)
    error = result.get("error")

    # A missing record gets 404. A failed lookup gets 503 so callers can distinguish them.
    if error == "Container not found":
        raise HTTPException(status_code=404, detail="Container not found")
    if error is not None:
        raise HTTPException(status_code=503, detail="Shipment lookup unavailable")

    # Validate the response fields before FastAPI turns them into JSON.
    return ShipmentStatus.model_validate(result)


# FastAPI uses this model to validate the question before the route runs.
class PolicyQuestion(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


def get_policy_client() -> OpenAI:
    # Bound each provider call and let the route report failures without automatic retries.
    return OpenAI(timeout=20.0, max_retries=0)


@app.post("/policy/ask")
def ask_policy(request: PolicyQuestion, response: Response) -> PolicyAnswer:
    # Read the current policies before making a provider call. A missing corpus gets 503.
    try:
        chunks = load_policy_chunks()
    except (OSError, UnicodeError):
        raise HTTPException(status_code=503, detail="Policy documents unavailable") from None

    if not chunks:
        raise HTTPException(status_code=503, detail="Policy documents unavailable")

    # A matching JSON file supplies the policy vectors. None lets the search build them on demand.
    policy_embeddings = load_policy_embeddings(chunks, POLICY_INDEX_PATH)
    try:
        # Use the same client for embedding and answering, then close it on exit.
        with get_policy_client() as client:
            answer = answer_policy_question(
                client, request.question, chunks, policy_embeddings=policy_embeddings
            )
    # Give callers a consistent error message when the provider or its output fails.
    except (OpenAIError, ValueError):
        raise HTTPException(status_code=503, detail="Policy answer unavailable") from None

    # Swagger shows which search path ran under Response headers.
    response.headers["X-Policy-Embedding-Mode"] = (
        "saved-index" if policy_embeddings is not None else "live-batch"
    )
    return answer
