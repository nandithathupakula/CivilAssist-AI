import chromadb

from backend.config import BASE_DIR
from backend.services.document_service import document_service
from backend.services.embedding_service import embedding_service


class VectorService:

    def __init__(self):

        self.db_path = BASE_DIR / "storage" / "vector_db"
        self.db_path.mkdir(parents=True, exist_ok=True)

        self.client = chromadb.PersistentClient(
            path=str(self.db_path)
        )

        self.collection_name = "civilassist_knowledge"

        self.collection = self.client.get_or_create_collection(
            name=self.collection_name,
            metadata={"hnsw:space": "cosine"}
        )

    def index_documents(self):

        documents = document_service.load_documents()
        chunks = document_service.chunk_documents(documents)

        if not chunks:
            raise ValueError("No document chunks found.")

        texts = [chunk["text"] for chunk in chunks]

        embeddings = embedding_service.embed_documents(texts)

        self.collection.upsert(
            ids=[chunk["id"] for chunk in chunks],
            documents=texts,
            embeddings=embeddings,
            metadatas=[
                chunk["metadata"] for chunk in chunks
            ]
        )

        # Remove outdated chunks.
        current_ids = {chunk["id"] for chunk in chunks}
        stored_ids = set(self.collection.get()["ids"])
        stale_ids = list(stored_ids - current_ids)

        if stale_ids:
            self.collection.delete(ids=stale_ids)

        return {
            "documents": len(documents),
            "chunks": len(chunks),
            "indexed": self.collection.count()
        }

    def search(self, query: str, top_k: int = 5):

        if not query.strip():
            raise ValueError("Search query cannot be empty.")

        if top_k < 1:
            raise ValueError("top_k must be at least 1.")

        count = self.collection.count()

        if count == 0:
            return []

        query_embedding = embedding_service.embed_text(query)

        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, count),
            include=[
                "documents",
                "metadatas",
                "distances"
            ]
        )

        matches = []

        for i in range(len(results["ids"][0])):

            matches.append({
                "id": results["ids"][0][i],
                "text": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "similarity": round(
                    1 - results["distances"][0][i], 4
                )
            })

        return matches

    def count(self):
        return self.collection.count()


vector_service = VectorService()