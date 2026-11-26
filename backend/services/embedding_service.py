from fastembed import TextEmbedding


class EmbeddingService:

    def __init__(self):
        self.model_name = "all-MiniLM-L6-v2"
        self.model = None

    def _load_model(self):

        if self.model is None:

            print("Loading lightweight embedding model...")

            self.model = TextEmbedding(
                model_name="sentence-transformers/all-MiniLM-L6-v2",
                threads=1
            )

            print("Embedding model loaded successfully.")

        return self.model

    def embed_text(self, text: str):

        model = self._load_model()

        embedding = next(
            model.embed(
                [text],
                batch_size=1
            )
        )

        return embedding.tolist()

    def embed_documents(self, texts: list[str]):

        if not texts:
            return []

        model = self._load_model()

        embeddings = model.embed(
            texts,
            batch_size=4
        )

        return [
            embedding.tolist()
            for embedding in embeddings
        ]


embedding_service = EmbeddingService()