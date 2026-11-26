import re
from pathlib import Path
from backend.config import BASE_DIR


class DocumentService:

    def __init__(self):
        self.data_dir = BASE_DIR / "data"

    def load_documents(self):
        documents = []

        for file_path in sorted(self.data_dir.rglob("*.md")):

            content = file_path.read_text(
                encoding="utf-8"
            ).strip()

            if not content:
                continue

            documents.append({
                "filename": file_path.name,
                "source": str(
                    file_path.relative_to(BASE_DIR)
                ),
                "category": file_path.parent.name,
                "content": content
            })

        return documents

    def chunk_documents(
        self,
        documents,
        chunk_size=150,
        overlap=30
    ):
        if not 0 <= overlap < chunk_size:
            raise ValueError("Invalid chunk overlap")

        chunks = []

        for document in documents:

            sections = re.split(
                r"(?m)(?=^#{1,2}\s)",
                document["content"]
            )

            chunk_index = 0

            for section in sections:

                words = section.split()

                if not words:
                    continue

                heading = section.strip().splitlines()[0]

                # Skip sections containing only a heading.
                if " ".join(words) == " ".join(heading.split()) and heading.startswith("#"):
                    continue

                for start in range(
                    0, len(words), chunk_size - overlap
                ):
                    end = start + chunk_size

                    text = " ".join(words[start:end])

                    # Preserve headings without duplicating them.
                    chunk_text = (
                        text if start == 0
                        else f"{heading}\n{text}"
                    )

                    chunks.append({
                        "id": (
                            f"{document['source']}"
                            f"_{chunk_index}"
                        ),
                        "text": chunk_text,
                        "metadata": {
                            "filename": document["filename"],
                            "source": document["source"],
                            "category": document["category"],
                            "chunk_index": chunk_index
                        }
                    })

                    chunk_index += 1

                    if end >= len(words):
                        break

        return chunks


document_service = DocumentService()