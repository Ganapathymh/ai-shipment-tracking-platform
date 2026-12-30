"""Build and read the local embedding index for the synthetic policy corpus."""

from pathlib import Path
from tempfile import NamedTemporaryFile

from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel, FiniteFloat, ValidationError

from read_documents import load_policy_chunks
from semantic_search import EMBEDDING_MODEL, PolicyChunk, chunk_embedding_text, embed_texts

# Keep the generated JSON next to the app files, outside the documents folder.
POLICY_INDEX_PATH = Path(__file__).resolve().with_name("policy_embeddings.json")


# One saved record holds the original chunk and its list of embedding numbers.
class IndexedChunk(BaseModel):
    chunk: PolicyChunk
    embedding: list[FiniteFloat]


# The file also records the model so we can check which model created the vectors.
class PolicyIndex(BaseModel):
    model: str
    records: list[IndexedChunk]


def build_policy_index(
    client: OpenAI, chunks: list[PolicyChunk], index_path: Path = POLICY_INDEX_PATH
) -> None:
    # An empty corpus needs no API request and cannot produce a useful index.
    if not chunks:
        raise ValueError("No policy chunks to embed.")

    # Embed the policies together once, then keep each vector next to its source record.
    vectors = embed_texts(client, [chunk_embedding_text(chunk) for chunk in chunks])
    # zip pairs each chunk with its vector. strict=True catches unequal list lengths.
    records = [
        IndexedChunk(chunk=chunk, embedding=vector)
        for chunk, vector in zip(chunks, vectors, strict=True)
    ]
    index = PolicyIndex(model=EMBEDDING_MODEL, records=records)

    # Replace the file only after the full JSON is written. Readers see a complete index.
    # The temporary file lives in the same folder so it can replace the old index safely.
    temporary_path = None
    try:
        with NamedTemporaryFile("w", encoding="utf-8", dir=index_path.parent, delete=False) as file:
            temporary_path = Path(file.name)
            # model_dump_json turns the Python record into text we can save on disk.
            file.write(index.model_dump_json() + "\n")
        temporary_path.replace(index_path)
    finally:
        # Remove any temporary file still present if writing or replacing failed.
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)


def load_policy_embeddings(
    chunks: list[PolicyChunk], index_path: Path = POLICY_INDEX_PATH
) -> list[list[float]] | None:
    try:
        # Pydantic checks the file structure and that the stored values are finite numbers.
        index = PolicyIndex.model_validate_json(index_path.read_bytes())
    except (OSError, ValidationError):
        # None tells the search to embed the chunks during this request instead.
        return None

    # Reuse vectors only when the model and the current policy texts and sources match.
    if index.model != EMBEDDING_MODEL or [record.chunk for record in index.records] != chunks:
        return None
    # The comparison needs vectors of the same, nonzero length.
    dimensions = {len(record.embedding) for record in index.records}
    if len(dimensions) != 1 or 0 in dimensions:
        return None
    # Return just the vectors. Their matching source chunks are already loaded by the route.
    return [record.embedding for record in index.records]


def main() -> None:
    chunks = load_policy_chunks()
    if not chunks:
        raise SystemExit("No policy documents found.")
    # A matching file already has the policy vectors, so skip the OpenAI request.
    if load_policy_embeddings(chunks) is not None:
        print(f"{POLICY_INDEX_PATH.name} is up to date.")
        return

    # Read the configured OpenAI key only when this command needs to build the index.
    load_dotenv(POLICY_INDEX_PATH.with_name(".env"))
    with OpenAI(timeout=25.0, max_retries=0) as client:
        build_policy_index(client, chunks)
    print(f"Saved {len(chunks)} policy embeddings to {POLICY_INDEX_PATH.name}.")


# Running this file builds the index. Importing its functions just makes them available.
if __name__ == "__main__":
    main()
