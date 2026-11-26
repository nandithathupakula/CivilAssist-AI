# CivilAssist AI

### AI-Powered Engineering Intelligence & Proposal Automation

CivilAssist AI is an AI-powered knowledge management and proposal automation platform designed for civil engineering and infrastructure consulting firms.

The platform combines Retrieval-Augmented Generation (RAG), specialized AI workflows, semantic document search, and deterministic compliance validation to streamline engineering proposal preparation and internal knowledge retrieval.

> This project is a functional proof of concept using fictional engineering data. All generated engineering content requires qualified human review.

---

## Key Features

| Feature | Description |
|---|---|
| Knowledge Assistant | Evidence-grounded answers from internal engineering documents |
| RFP Analyzer | Extracts requirements, evaluation criteria, qualifications and submission risks |
| Personnel Matcher | Matches engineering personnel against project requirements |
| Project Matcher | Identifies relevant historical engineering projects |
| Proposal Generator | Generates structured technical proposals with supporting citations |
| Compliance Auditor | Reviews proposals for qualification gaps and submission risks |
| Knowledge Base | Local semantic document search using vector embeddings |
| Compliance Validation | Independent rule-based experience and licensing checks |
| Document Export | PDF, Markdown and JSON report export |

---

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[FastAPI Backend]

    B --> C[Knowledge Assistant]
    B --> D[Specialized AI Workflows]
    B --> E[Semantic Search]
    B --> F[Deterministic Validation]

    C --> G[RAG Pipeline]
    G --> H[ChromaDB]
    E --> H

    I[Engineering Documents] --> J[Document Processing]
    J --> K[Sentence Transformer Embeddings]
    K --> H

    D --> L[Markdown Skill Definitions]
    D --> I

    G --> M[Claude API]
    D --> M

    N[Structured Qualification Records] --> F

    M --> O[AI Generated Reports]
    F --> P[Independent Validation Findings]

    O --> Q[Human Review]
    P --> Q

    Q --> R[PDF / Markdown / JSON Export]
```

---

## Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- React Markdown

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- Anthropic Python SDK

### Artificial Intelligence

- Anthropic Claude API
- Retrieval-Augmented Generation (RAG)
- Sentence Transformers
- all-MiniLM-L6-v2
- ChromaDB
- Cosine similarity retrieval
- Reusable Markdown-based AI skill definitions
- Deterministic business rules

---

## AI Workflow Architecture

CivilAssist AI implements five specialized AI workflows using reusable skill definitions.

Each skill contains task-specific instructions, evidence requirements, output guidelines and domain constraints.

The backend selects relevant engineering documents and constructs a grounded prompt for the language model.

| Skill | Purpose |
|---|---|
| RFP Analyzer | Procurement requirement extraction |
| Personnel Matcher | Engineering team qualification assessment |
| Project Matcher | Historical project relevance analysis |
| Proposal Generator | Technical proposal preparation |
| Compliance Auditor | Proposal quality and compliance review |

The skill-based architecture separates domain instructions from application logic, making individual workflows easier to maintain and extend.

---

## Retrieval-Augmented Generation

The Knowledge Assistant uses a local semantic retrieval pipeline:

1. Load internal engineering documents.
2. Split documents into overlapping text chunks.
3. Generate normalized vector embeddings.
4. Store embeddings and metadata in ChromaDB.
5. Retrieve relevant document excerpts using cosine similarity.
6. Construct an evidence-grounded prompt.
7. Generate an answer using Claude.
8. Return supporting document references.

### Demonstration Knowledge Base

- 7 fictional engineering documents
- 56 indexed document chunks
- 384-dimensional embeddings
- Local embedding generation
- Persistent vector storage

Semantic document search operates independently of Claude and does not require paid LLM requests.

---

## Hybrid Compliance Validation

LLM-generated assessments can incorrectly interpret missing evidence as confirmed non-compliance.

CivilAssist AI includes an independent deterministic validation engine to provide consistent qualification checks.

| Evidence | Classification |
|---|---|
| Experience meets the minimum requirement | COMPLIANT |
| Experience is below the minimum requirement | NON-COMPLIANT |
| Experience is undocumented | NOT VERIFIED |
| Required professional license is undocumented | NOT VERIFIED |
| License is documented but active status is unknown | NOT VERIFIED |
| Required license is confirmed inactive | NON-COMPLIANT |
| Required license is confirmed active | COMPLIANT |

### Example

The demonstration RFP requires a Water Resources Engineer with at least eight years of experience and an active Kentucky PE license.

The proposed engineer has ten years of experience, but only an Ohio PE license is documented.

The validation engine returns:

- Experience: COMPLIANT
- Kentucky PE license: NOT VERIFIED
- Overall checked status: NOT VERIFIED

Missing documentation is not treated as affirmative evidence of non-compliance.

The independent validation results are displayed alongside the AI-generated assessment for human review.

---

## Proposal Preparation Workflow

```mermaid
flowchart LR
    A[RFP Analysis] --> B[Personnel Matching]
    B --> C[Project Matching]
    C --> D[Proposal Generation]
    D --> E[Compliance Audit]
    E --> F[Human Review]
    F --> G[Document Export]
```

The application supports transferring generated or imported proposals into the Compliance Auditor.

Browser session storage preserves workflow results and invalidates saved audits when the associated proposal changes.

---

## Project Structure

```text
CivilAssist-AI/
├── backend/
│   ├── main.py
│   ├── config.py
│   └── services/
│       ├── llm_service.py
│       ├── document_service.py
│       ├── embedding_service.py
│       ├── vector_service.py
│       ├── rag_service.py
│       ├── skill_service.py
│       ├── validation_service.py
│       └── compliance_service.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── config/
│   │   └── utils/
│   └── package.json
│
├── data/
│   ├── company/
│   ├── projects/
│   ├── resumes/
│   ├── rfps/
│   ├── proposals/
│   ├── templates/
│   ├── checklists/
│   └── structured/
│
├── skills/
├── scripts/
├── storage/
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Installation

### Prerequisites

- Python 3.11 or 3.12
- Node.js 20+
- npm
- Anthropic API key

### 1. Clone the repository

Clone this repository using its GitHub URL and navigate into the project directory.

### 2. Create a Python virtual environment

```bash
python3 -m venv .venv
source .venv/bin/activate
```

For Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

```bash
cp .env.example .env
```

Update the environment file:

```env
ANTHROPIC_API_KEY=your_api_key_here
ANTHROPIC_MODEL=claude-haiku-5-5
MAX_TOKENS=2048
```

Use a Claude model available to your Anthropic account.

Never commit your actual API key.

### 5. Initialize the knowledge base

Initialize the local knowledge base before using semantic retrieval.

```bash
python scripts/index_knowledge.py
```

This command processes the demonstration documents, generates vector embeddings and initializes the persistent ChromaDB index.


The embedding model may require an initial download.

### 6. Start the backend

```bash
python -m uvicorn backend.main:app --reload
```

Backend:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

### 7. Start the frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

http://localhost:5173

### 8. Production frontend build

```bash
cd frontend
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Application health |
| POST | /api/chat | Direct AI interaction |
| POST | /api/rag/chat | Grounded knowledge assistant |
| GET | /api/knowledge/status | Vector index information |
| POST | /api/knowledge/search | Semantic document retrieval |
| GET | /api/skills | Available AI workflows |
| POST | /api/skills/execute | Execute a specialized AI workflow |
| GET | /api/compliance/validate | Deterministic qualification validation |

---

## Cost-Conscious AI Design

The application minimizes unnecessary LLM usage through:

- Local embedding generation
- Local vector database retrieval
- Configurable Claude model selection
- Workflow-specific output token limits
- Reuse of generated reports
- Deterministic validation without LLM requests
- API token usage reporting

---

## Responsible AI and Security

- API credentials remain on the backend.
- Environment files are excluded from version control.
- Generated reports include human review requirements.
- Supporting document references improve traceability.
- Missing evidence is distinguished from confirmed non-compliance.
- Truncated proposals are rejected by the audit workflow.
- The demonstration dataset contains fictional engineering records.

---

## Current Limitations

- The application is a local proof of concept.
- The knowledge base uses predefined demonstration documents.
- Structured qualification records are maintained manually.
- Professional license validity is not verified against live licensing databases.
- Independent validation currently covers experience and licensing.
- Rule-based findings do not automatically rewrite conflicting AI-generated reports.
- PDF export uses browser-based printing.
- Production authentication, access control and deployment hardening are not implemented.

---

## Future Enhancements

- Dynamic document upload and indexing
- PDF and DOCX document ingestion
- Automated structured evidence extraction
- Expanded compliance rule engine
- Local LLM deployment
- Role-based access control
- Persistent workflow history
- Automated evaluation and regression testing
- Enterprise document management integration

---

## Disclaimer

CivilAssist AI is an engineering intelligence demonstration platform, not a substitute for licensed professional engineering judgment.

All generated proposals, compliance assessments and technical recommendations must be independently reviewed before professional use or submission.
