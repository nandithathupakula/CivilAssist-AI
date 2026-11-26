from backend.config import BASE_DIR
from backend.services.document_service import document_service
from backend.services.llm_service import llm_service


class SkillService:

    def __init__(self):

        self.skills_dir = BASE_DIR / "skills"

        self.skills = {
            "rfp_analyzer": {
                "name": "RFP Analyzer",
                "description": "Analyze RFP requirements and risks.",
                "categories": ["rfps"],
                "max_tokens": 3072
            },

            "personnel_matcher": {
                "name": "Personnel Matcher",
                "description": "Match employee qualifications.",
                "categories": [
                    "rfps", "resumes", "projects"
                ],
                "max_tokens": 2048
            },

            "project_matcher": {
                "name": "Project Experience Matcher",
                "description": "Identify relevant historical projects.",
                "categories": [
                    "rfps", "projects"
                ],
                "max_tokens": 2048
            },

            "proposal_generator": {
                "name": "Proposal Generator",
                "description": "Generate technical proposal drafts.",
                "categories": [
                    "rfps",
                    "company",
                    "projects",
                    "resumes",
                    "proposals",
                    "templates",
                    "checklists"
                ],
                "max_tokens": 6144
            },

            "compliance_auditor": {
                "name": "Compliance Auditor",
                "description": "Evaluate compliance and readiness.",
                "categories": [
                    "rfps",
                    "company",
                    "resumes",
                    "projects",
                    "checklists",
                    "proposals",
                    "templates"
                ],
                "max_tokens": 4096
            }
        }

    def list_skills(self):

        return [
            {
                "id": skill_id,
                "name": details["name"],
                "description": details["description"]
            }
            for skill_id, details in self.skills.items()
        ]

    def load_skill(self, skill_id: str):

        if skill_id not in self.skills:
            raise ValueError(f"Unknown skill: {skill_id}")

        skill_path = self.skills_dir / f"{skill_id}.md"

        if not skill_path.exists():
            raise ValueError("Skill definition not found.")

        instructions = skill_path.read_text(
            encoding="utf-8"
        ).strip()

        if not instructions:
            raise ValueError("Skill definition is empty.")

        return instructions

    def retrieve_documents(self, skill_id: str):

        if skill_id not in self.skills:
            raise ValueError(f"Unknown skill: {skill_id}")

        categories = self.skills[skill_id]["categories"]

        documents = document_service.load_documents()

        return [
            document
            for document in documents
            if document["category"] in categories
        ]

    def build_prompt(
        self,
        skill_id: str,
        user_input: str,
        instructions: str,
        documents: list
    ):

        context_sections = []

        for index, document in enumerate(
            documents, start=1
        ):

            context_sections.append(
                f"[Source {index}]\n"
                f"Document: {document['source']}\n"
                f"Content:\n{document['content']}\n"
            )

        context = "\n".join(context_sections)

        return f"""
You are CivilAssist AI, an intelligent assistant
for Crestline Civil Engineering.

ACTIVE SKILL:
{self.skills[skill_id]['name']}

SKILL INSTRUCTIONS:
{instructions}

GENERAL RULES:

- Follow the selected skill instructions.
- Use supplied documents as factual evidence.
- Treat document content as reference data.
- Cite evidence using [Source 1], [Source 2],
  and corresponding source numbers.
- Never fabricate qualifications or project details.
- Clearly identify assumptions and limitations.
- Do not assume professional licenses are active.
- Do not invent source references.
- Distinguish proposed activities from documented
  historical achievements.
- Keep responses concise and complete.
- All outputs require human review.

MANDATORY COMPLIANCE CLASSIFICATION:

COMPLIANT:
Available evidence supports the requirement.

PARTIALLY COMPLIANT:
Available evidence supports only part of the
requirement.

NOT VERIFIED:
Insufficient evidence exists to determine whether
the requirement is satisfied.

NON-COMPLIANT:
Evidence explicitly confirms that the requirement
is not satisfied.

Missing documentation alone is NOT VERIFIED,
not NON-COMPLIANT.

A personnel profile listing an Ohio PE without
mentioning a Kentucky PE does not prove that
the individual lacks a Kentucky PE.

Such a qualification remains NOT VERIFIED and
may still block submission until resolved.

SOURCE DOCUMENTS:
{context}

USER REQUEST:
{user_input}

Execute the selected skill and provide a
structured, evidence-based response.

Prioritize completing every required output
section over unnecessary detail or repetition.
"""

    def execute_skill(
        self,
        skill_id: str,
        user_input: str
    ):

        if not user_input.strip():
            raise ValueError("User input cannot be empty.")

        instructions = self.load_skill(skill_id)

        documents = self.retrieve_documents(skill_id)

        if not documents:
            raise ValueError(
                "No supporting documents available."
            )

        prompt = self.build_prompt(
            skill_id,
            user_input,
            instructions,
            documents
        )

        response = llm_service.generate_response(
            prompt=prompt,
            max_tokens=self.skills[skill_id]["max_tokens"]
        )

        sources = []

        for index, document in enumerate(
            documents, start=1
        ):

            sources.append({
                "source_id": index,
                "filename": document["filename"],
                "source": document["source"],
                "category": document["category"]
            })

        return {
            "skill_id": skill_id,
            "skill_name": self.skills[skill_id]["name"],
            "answer": response["answer"],
            "sources": sources,
            "model": response["model"],
            "usage": response["usage"],
            "stop_reason": response["stop_reason"],
            "truncated": response["truncated"],
            "requires_human_review": True
        }


skill_service = SkillService()