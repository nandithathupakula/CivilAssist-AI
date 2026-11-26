import os
import secrets
import time

from collections import deque
from threading import Lock

from fastapi import HTTPException, Header


class SecurityService:

    def __init__(self):

        self.password = os.getenv("DEMO_PASSWORD", "")
        self.is_production = (
            os.getenv("APP_ENV", "development") == "production"
        )

        self.max_requests = int(
            os.getenv("DEMO_MAX_REQUESTS", "10")
        )

        self.window_seconds = 3600

        self.requests = deque()
        self.lock = Lock()

        if self.is_production and not self.password:
            raise RuntimeError(
                "DEMO_PASSWORD must be configured in production."
            )

    def verify_access(self, password):

        if not self.password and not self.is_production:
            return

        if not password or not secrets.compare_digest(
            password.encode("utf-8"),
            self.password.encode("utf-8")
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid or missing demo access password."
            )

    def check_rate_limit(self):

        now = time.monotonic()

        with self.lock:

            while (
                self.requests
                and now - self.requests[0] >= self.window_seconds
            ):
                self.requests.popleft()

            if len(self.requests) >= self.max_requests:

                raise HTTPException(
                    status_code=429,
                    detail=(
                        "Demo AI request limit reached. "
                        "Please try again later."
                    )
                )

            self.requests.append(now)


security_service = SecurityService()


def require_demo_access(
    x_demo_password: str | None = Header(default=None)
):
    security_service.verify_access(x_demo_password)


def require_ai_access(
    x_demo_password: str | None = Header(default=None)
):
    security_service.verify_access(x_demo_password)
    security_service.check_rate_limit()