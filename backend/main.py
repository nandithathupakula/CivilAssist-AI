import os
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import anthropic
from backend.services.security_service import require_ai_access

from backend.services.llm_service import llm_service
from backend.services.rag_service import rag_service
from backend.services.vector_service import vector_service
from backend.services.skill_service import skill_service


app = FastAPI(
    title="CivilAssist AI",
    description="AI-powered Civil Engineering Assistant",
    version="0.3.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        *[origin.strip() for origin in os.getenv("ALLOWED_ORIGINS", "").split(",") if origin.strip()]
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


class ChatRequest(BaseModel):

    message: str = Field(
        min_length=1,
        max_length=10000
    )


class SearchRequest(BaseModel):

    query: str = Field(
        min_length=1,
        max_length=2000
    )

    top_k: int = Field(
        default=5,
        ge=1,
        le=20
    )


class SkillRequest(BaseModel):

    skill_id: str = Field(
        min_length=1,
        max_length=100
    )

    user_input: str = Field(
        min_length=1,
        max_length=30000
    )


@app.get("/")
def root():

    return {
        "application": "CivilAssist AI",
        "status": "running",
        "version": "0.3.0"
    }


@app.get("/api/health")
def health_check():

    return {
        "status": "healthy",
        "indexed_chunks": vector_service.count(),
        "available_skills": len(
            skill_service.list_skills()
        )
    }


@app.post("/api/chat", dependencies=[Depends(require_ai_access)])
def chat(request: ChatRequest):

    try:
        return llm_service.generate_response(
            request.message
        )

    except anthropic.APIError as e:

        print(type(e).__name__)

        raise HTTPException(
            status_code=502,
            detail="Unable to generate AI response."
        )


@app.post("/api/rag/chat", dependencies=[Depends(require_ai_access)])
def rag_chat(request: ChatRequest):

    try:
        result = rag_service.answer_question(
            request.message
        )

        return result

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except anthropic.APIError as e:

        print(type(e).__name__)

        raise HTTPException(
            status_code=502,
            detail="Unable to generate grounded response."
        )


@app.post("/api/knowledge/search")
def search_knowledge(request: SearchRequest):

    try:
        results = vector_service.search(
            query=request.query,
            top_k=request.top_k
        )

        return {
            "query": request.query,
            "total_results": len(results),
            "results": results
        }

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


@app.get("/api/knowledge/status")
def knowledge_status():

    return {
        "status": (
            "ready"
            if vector_service.count()
            else "empty"
        ),
        "indexed_chunks": vector_service.count(),
        "embedding_model": "all-MiniLM-L6-v2",
        "vector_database": "ChromaDB"
    }


@app.get("/api/skills")
def get_skills():

    skills = skill_service.list_skills()

    return {
        "total_skills": len(skills),
        "skills": skills
    }


@app.post("/api/skills/execute", dependencies=[Depends(require_ai_access)])
def execute_skill(request: SkillRequest):

    try:
        return skill_service.execute_skill(
            skill_id=request.skill_id,
            user_input=request.user_input
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except anthropic.APIError as e:

        print(type(e).__name__)

        raise HTTPException(
            status_code=502,
            detail="Unable to execute AI skill."
        )


from backend.services.compliance_service import (
    compliance_service,
)


@app.get("/api/compliance/validate")
def validate_compliance():
    return compliance_service.validate_team()



from backend.services.security_service import require_demo_access


@app.get("/api/auth/verify")
def verify_demo_access(
    access=Depends(require_demo_access)
):
    return {
        "authenticated": True,
        "message": "Demo access granted."
    }
