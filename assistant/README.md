# AI Logistics Assistant (agentic AI + RAG)

The assistant module of the shipment tracking platform. Sales and logistics staff ask questions in plain English, about a live shipment or about company procedures, and get answers grounded in real data instead of model guesses.

## Two capabilities

### 1. Shipment questions → tool calling over PostgreSQL
*"Where is container ABCU1234567 and when will it arrive?"*

- The LLM (OpenAI Responses API) decides which tool to call: `get_shipment_status` or `get_shipment_eta`.
- Tools have strict JSON schemas; the agent loops through several rounds of tool calls when it needs more than one lookup.
- Tools read live shipment data from PostgreSQL (`shipment_db.py`), so status and ETAs come from the database.

### 2. Procedure questions → RAG over policy documents
*"How many free days do we get on an import container?"*

1. **Ingestion and chunking** (`read_documents.py`): Markdown policies are split by section; each chunk keeps its heading and policy metadata for context.
2. **Embeddings** (`semantic_search.py`): OpenAI `text-embedding-3-small`. A saved index (`policy_index.py`) means only the question is embedded at query time.
3. **Semantic search:** chunks are scored against the question and the best matches are returned.
4. **Grounded answer with sources:** the answer is built from the retrieved chunks and cites the policy it came from.

The sample policies in `documents/` are **synthetic** (a fictional "Harborline Logistics"). They include an outdated 2024 version of one policy, to test that retrieval picks the current one.

## API (FastAPI)

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/chat` | Agent with tool calling for shipment questions |
| `GET` | `/shipments/{container_number}` | Direct shipment status lookup |
| `POST` | `/policy/ask` | RAG answer to a policy question, with sources |

Requests and responses are validated with **Pydantic** models.

## Evaluation and tests

- `evaluation/run_retrieval_eval.py`: checks that the right policy chunks are retrieved for each test question.
- `evaluation/run_rag_eval.py` + `rag_eval_cases.json`: end-to-end answer checks against expected sources.
- `tests/`: 24 unit tests (API, policy endpoint, retrieval and RAG evaluation logic) plus a database integration test.

```bash
pip install -r requirements.txt
pytest --ignore=tests/integration      # 24 passed
```

## Run it

```bash
cp .env.example .env                   # add your OpenAI key and database settings
python policy_index.py                 # build the embeddings index once
uvicorn api:app --reload
```
