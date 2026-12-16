import hashlib
from pathlib import Path

from app.core.config import settings
from app.services.rag.embeddings import generate_embeddings
from app.services.rag.vector_store import get_knowledge_collection


KNOWLEDGE_DIRECTORY = Path(__file__).resolve().parents[2] / "knowledge_base"


def split_into_chunks(text: str) -> list[dict]:
    sections = []
    current_section = "General"
    current_paragraphs = []

    for line in text.splitlines():
        line = line.strip()

        if not line:
            continue

        if line.startswith("## "):
            if current_paragraphs:
                sections.append((current_section, current_paragraphs))
                current_paragraphs = []

            current_section = line[3:].strip()
            continue

        if line.startswith("# "):
            continue

        current_paragraphs.append(line)

    if current_paragraphs:
        sections.append((current_section, current_paragraphs))

    chunks = []

    for section, paragraphs in sections:
        current = ""

        for paragraph in paragraphs:
            candidate = f"{current}\n{paragraph}".strip()

            if len(candidate) > settings.RAG_CHUNK_SIZE and current:
                chunks.append({
                    "text": current,
                    "section": section,
                })

                overlap = current[-settings.RAG_CHUNK_OVERLAP:]
                current = f"{overlap}\n{paragraph}".strip()
            else:
                current = candidate

            while len(current) > settings.RAG_CHUNK_SIZE:
                part = current[:settings.RAG_CHUNK_SIZE].strip()

                chunks.append({
                    "text": part,
                    "section": section,
                })

                current = current[
                    settings.RAG_CHUNK_SIZE - settings.RAG_CHUNK_OVERLAP:
                :].strip()

        if current:
            chunks.append({
                "text": current,
                "section": section,
            })

    return chunks


def ingest_knowledge_base() -> dict:
    collection = get_knowledge_collection()
    files = sorted(KNOWLEDGE_DIRECTORY.glob("*.md"))

    if not files:
        raise FileNotFoundError(
            f"No Markdown files found in {KNOWLEDGE_DIRECTORY}"
        )

    total_chunks = 0

    for file_path in files:
        content = file_path.read_text(encoding="utf-8")
        chunks = split_into_chunks(content)

        if not chunks:
            continue

        source = file_path.name

        collection.delete(where={"source": source})

        texts = [chunk["text"] for chunk in chunks]
        embeddings = generate_embeddings(texts)

        ids = [
            hashlib.sha256(
                f"{source}:{index}:{chunk['text']}".encode("utf-8")
            ).hexdigest()
            for index, chunk in enumerate(chunks)
        ]

        collection.add(
            ids=ids,
            documents=texts,
            embeddings=embeddings,
            metadatas=[
                {
                    "source": source,
                    "section": chunk["section"],
                    "chunk_index": index,
                }
                for index, chunk in enumerate(chunks)
            ],
        )

        total_chunks += len(chunks)

    return {
        "status": "success",
        "files_processed": len(files),
        "chunks_indexed": total_chunks,
        "collection": settings.RAG_COLLECTION_NAME,
        "total_documents": collection.count(),
    }
