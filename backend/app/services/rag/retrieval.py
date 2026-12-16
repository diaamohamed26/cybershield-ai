from app.core.config import settings
from app.services.rag.embeddings import generate_query_embedding
from app.services.rag.vector_store import get_knowledge_collection


def retrieve_knowledge(question: str) -> list[dict]:
    collection = get_knowledge_collection()

    if collection.count() == 0:
        return []

    query_embedding = generate_query_embedding(question)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(settings.RAG_TOP_K, collection.count()),
        include=["documents", "metadatas", "distances"],
    )

    retrieved = []

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    for document, metadata, distance in zip(
        documents, metadatas, distances
    ):
        similarity = 1.0 - float(distance)

        if similarity < settings.RAG_SIMILARITY_THRESHOLD:
            continue

        retrieved.append({
            "content": document,
            "source": metadata.get("source", "Unknown"),
            "section": metadata.get("section", "General"),
            "chunk_index": metadata.get("chunk_index", 0),
            "similarity": round(similarity, 4),
        })

    return retrieved
