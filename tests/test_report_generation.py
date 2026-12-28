"""Runs the whole report flow with the real OpenAI/LangChain clients against a local fake
LLM server, so incompatible library versions fail here and not in production."""
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

from app.agents import report_agent
from app.agents.news.scrapers import tavily_client
from app.agents.sicil_gazetesi.analyzer import analyze_text
from app.config import settings

ARGS = {"company_name": "Test AŞ", "start_date": "01/01/2025", "end_date": "02/01/2025"}


def reply(body):
    messages = body["messages"]
    if "response_format" in body:  # registry analysis (structured output)
        return {"content": json.dumps({"summary": "özet", "risk_score": 1, "details": []})}
    if not body.get("tools"):  # sentiment
        return {"content": "OLUMLU"}
    if any(m["role"] == "tool" for m in messages):  # final report
        return {"content": "# Test Raporu\n\nİçerik"}
    return {
        "content": None,
        "tool_calls": [
            {"id": f"c{i}", "type": "function", "function": {"name": name, "arguments": json.dumps(ARGS)}}
            for i, name in enumerate(["search_tavily", "search_tender_bans", "search_sicil_gazetesi"])
        ],
    }


class FakeOpenAI(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        data = json.dumps({
            "id": "x", "object": "chat.completion", "created": 0, "model": body["model"],
            "choices": [{"index": 0, "finish_reason": "stop", "message": {"role": "assistant", **reply(body)}}],
            "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2},
        }).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


@pytest.fixture
def fake_llm(monkeypatch):
    server = HTTPServer(("127.0.0.1", 0), FakeOpenAI)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    monkeypatch.setattr(settings, "OPENAI_BASE_URL", f"http://127.0.0.1:{server.server_port}/v1")
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "test")
    monkeypatch.setenv("NO_PROXY", "127.0.0.1")
    yield
    server.shutdown()


def test_generate_report(client, fake_llm, monkeypatch, tmp_path):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(settings, "TAVILY_API_KEY", "test")
    monkeypatch.setattr(settings, "APP_ACCESS_CODE", "")
    news = {"results": [{"title": "Haber", "url": "https://example.com", "content": "Uzun bir haber metni"}]}
    monkeypatch.setattr(tavily_client.TavilyClient, "search", lambda self, **kw: news)
    monkeypatch.setattr(tavily_client.TavilyScraper, "_get_article_image", lambda self, url: None)
    monkeypatch.setattr(report_agent.TenderBanClient, "search", lambda self, *a: [])

    class NoRegistry:
        async def ainvoke(self, state):
            return {"analysis_results": []}

    monkeypatch.setattr(report_agent, "sicil_app", NoRegistry())

    response = client.post("/api/report/generate", json={**ARGS, "agent_type": "TAVILY"})
    assert response.status_code == 200, response.text
    assert response.content.startswith(b"%PDF")
    reports = client.get("/api/report/list").json()["reports"]
    newest = max(reports, key=lambda r: r["id"])
    assert (newest["company_name"], newest["status"]) == ("Test AŞ", "COMPLETED")


def test_registry_analysis(fake_llm):
    assert analyze_text("metin", "Test AŞ").summary == "özet"
