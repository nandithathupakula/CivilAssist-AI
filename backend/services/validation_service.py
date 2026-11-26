class ValidationService:

    @staticmethod
    def validate_experience(actual_years, required_years):
        if actual_years is None:
            return "NOT VERIFIED"

        if actual_years >= required_years:
            return "COMPLIANT"

        return "NON-COMPLIANT"

    @staticmethod
    def validate_license(
        required_state,
        documented_states,
        active_status=None,
    ):
        required_state = required_state.strip().lower()

        documented_states = [
            state.strip().lower()
            for state in (documented_states or [])
        ]

        if required_state not in documented_states:
            return "NOT VERIFIED"

        if active_status is None:
            return "NOT VERIFIED"

        if active_status is False:
            return "NON-COMPLIANT"

        if active_status is True:
            return "COMPLIANT"

        return "NOT VERIFIED"

    def validate_personnel(
        self,
        name,
        role,
        actual_years,
        required_years,
        required_state=None,
        documented_states=None,
        active_status=None,
    ):
        experience_status = self.validate_experience(
            actual_years,
            required_years,
        )

        license_status = (
            self.validate_license(
                required_state,
                documented_states,
                active_status,
            )
            if required_state
            else "NOT APPLICABLE"
        )

        statuses = [
            experience_status,
            license_status,
        ]

        if "NON-COMPLIANT" in statuses:
            overall_status = "NON-COMPLIANT"

        elif "NOT VERIFIED" in statuses:
            overall_status = "NOT VERIFIED"

        else:
            overall_status = "COMPLIANT"

        return {
            "name": name,
            "role": role,
            "actual_experience": actual_years,
            "required_experience": required_years,
            "experience_status": experience_status,
            "required_license_state": required_state,
            "documented_license_states": (
                documented_states or []
            ),
            "license_status": license_status,
            "overall_status": overall_status,
            "validation_method": "rule-based",
            "requires_human_review": True,
        }


validation_service = ValidationService()