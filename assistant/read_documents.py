from pathlib import Path

from semantic_search import PolicyChunk

# Start from this script's folder so the loader finds the policies from any terminal folder.
DOCUMENTS_DIR = Path(__file__).resolve().parent / "documents"


def load_policy_chunks(folder: Path = DOCUMENTS_DIR) -> list[PolicyChunk]:
    """Read the Markdown policies and carry each snippet's source along with it."""
    chunk_records: list[PolicyChunk] = []
    # glob finds the Markdown files. Sorting keeps their chunks in the same order on each run.
    for policy_path in sorted(folder.glob("*.md")):
        # Read the entire file as a string. The split below works on that string.
        text = policy_path.read_text(encoding="utf-8")

        # Read the status from the header before splitting the policy into chunks.
        header = text.partition("\n## ")[0]
        if any(line.strip().casefold() == "- status: superseded" for line in header.splitlines()):
            continue

        section_heading = ""

        # Start each file with a fresh heading so it cannot inherit another file's heading.
        # Two newline characters mark a blank line between blocks of Markdown.
        for chunk in text.split("\n\n"):
            # Skip blocks containing only whitespace.
            if not chunk.strip():
                continue
            if chunk.startswith("#"):
                # Remember this heading for the text blocks that come after it.
                section_heading = chunk
            else:
                # Keep the source with the words so the answer can cite this file and section.
                chunk_records.append({
                    "filename": policy_path.name,
                    "text": chunk,
                    "section_heading": section_heading,
                })

    # The caller gets one list with chunk records from the eligible policies.
    return chunk_records
