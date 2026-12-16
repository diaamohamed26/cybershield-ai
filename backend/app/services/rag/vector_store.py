import chromadb

from app.core.config import settings


def get_chroma_client():
    return chromadb.PersistentClient(
        path=settings.RAG_PERSIST_DIRECTORY
    )


def get_knowledge_collection():
    client = get_chroma_client()

    return client.get_or_create_collection(
        name=settings.RAG_COLLECTION_NAME,
        metadata={"hnsw:space": "cosine"},
    )
