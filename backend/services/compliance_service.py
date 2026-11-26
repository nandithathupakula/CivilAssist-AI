import json
from pathlib import Path
from collections import Counter

from backend.services.validation_service import (
    validation_service,
)


BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = (
    BASE_DIR
    / "data"
    / "structured"
    / "personnel_requirements.json"
)


class ComplianceService:

    def load_requirements(self):
        with DATA_PATH.open(
            "r",
            encoding="utf-8",
        ) as file:
            return json.load(file)

    def validate_team(self):
        data = self.load_requirements()

        findings = []

        for person in data["personnel"]:

            result = (
                validation_service.validate_personnel(
                    **person
                )
            )

            result["validation_scope"] = (
                "Experience and professional licensing only"
            )

            result["source_documents"] = [
                "data/rfps/sample_rfp.md",
                "data/resumes/team_profiles.md",
            ]

            findings.append(result)

        counts = Counter(
            item["overall_status"]
            for item in findings
        )

        if counts["NON-COMPLIANT"] > 0:
            readiness = "QUALIFICATION GAPS IDENTIFIED"

        elif counts["NOT VERIFIED"] > 0:
            readiness = "VERIFICATION REQUIRED"

        else:
            readiness = "CHECKED REQUIREMENTS SATISFIED"

        return {
            "rfp_id": data["rfp_id"],
            "project": data["project"],
            "validation_type": "deterministic",
            "dataset_type": data["dataset_type"],
            "total_personnel": len(findings),
            "summary": {
                "compliant": counts["COMPLIANT"],
                "non_compliant": counts["NON-COMPLIANT"],
                "not_verified": counts["NOT VERIFIED"],
            },
            "readiness": readiness,
            "findings": findings,
            "limitations": [
                "Checks experience and licensing only.",
                "Does not verify live licensing records.",
                "Certifications and project-specific experience require separate review.",
                "Does not establish overall proposal compliance.",
                "Uses manually structured demonstration data.",
            ],
            "requires_human_review": True,
        }


compliance_service = ComplianceService()