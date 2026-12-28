import pytest
from fastapi import HTTPException

from app.config import settings
from app.security import report_limiter

BODY = {"company_name": "X", "start_date": "01/01/2025", "end_date": "02/01/2025", "agent_type": "TAVILY"}


@pytest.fixture
def locked(monkeypatch):
    monkeypatch.setattr(settings, "APP_ACCESS_CODE", "test-code")


def test_saved_reports_are_public(client, locked):
    assert client.get("/api/report/list").status_code == 200
    assert client.get("/api/report/99999999").status_code == 404
    assert client.get("/api/report/99999999/pdf").status_code == 404


def test_generation_needs_code(client, locked, monkeypatch):
    hits = []

    def stop(ip):  # stands in for the limiter so nothing is generated
        hits.append(ip)
        raise HTTPException(status_code=429)

    monkeypatch.setattr(report_limiter, "hit", stop)
    assert client.post("/api/report/generate", json=BODY).status_code == 401
    assert client.post("/api/report/generate", json=BODY, headers={"X-Access-Code": "wrong"}).status_code == 401
    assert hits == []
    assert client.post("/api/report/generate", json=BODY, headers={"X-Access-Code": "test-code"}).status_code == 429
    assert len(hits) == 1


def test_other_endpoints_stay_locked(client, locked):
    for path in ("/api/companies", "/api/reports"):
        assert client.get(path).status_code == 401
    assert client.post("/api/news/search", json={}).status_code == 401
    assert client.post("/api/intelligence/analyze", json={}).status_code == 401
