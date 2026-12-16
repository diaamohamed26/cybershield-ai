from app.services.rag.ingestion import ingest_knowledge_base


if __name__ == "__main__":
    result = ingest_knowledge_base()

    print("\n===== RAG INGESTION RESULT =====")
    for key, value in result.items():
        print(f"{key}: {value}")
