import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(BASE_DIR))

from backend.services.vector_service import vector_service


def main():
    print("=" * 55)
    print("CivilAssist AI - Knowledge Base Initialization")
    print("=" * 55)

    try:
        print("\nInitializing document indexing...")

        previous_count = vector_service.count()

        print(f"Existing chunks: {previous_count}")

        vector_service.index_documents()

        total_chunks = vector_service.count()

        if total_chunks == 0:
            raise RuntimeError(
                "No document chunks were indexed."
            )

        print("\n" + "=" * 55)
        print("Knowledge base initialized successfully.")
        print(f"Total indexed chunks: {total_chunks}")
        print("Embedding model: all-MiniLM-L6-v2")
        print("Vector database: ChromaDB")
        print("=" * 55)

    except Exception as error:
        print(f"\nIndexing failed: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()