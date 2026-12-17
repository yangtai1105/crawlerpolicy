import json
from datetime import UTC, datetime, timedelta

import httpx
import yaml

from pipeline import news
from pipeline.fetchers.base import CandidateItem, FetchResult, ResultMode

BASELINE_TIME = datetime(2026, 11, 27, 8, tzinfo=UTC)
PUBLICATION_TIME = datetime(2026, 11, 28, 8, tzinfo=UTC)
SOURCE = "cf-changelog-ai-crawl-control"


def configure(root, *slugs):
    payload = []
    for slug in slugs:
        official = news.SOURCES[slug]
        payload.append({
            "slug": slug,
            "type": "rss_feed",
            "url": f"https://{official}/feed",
            "display_name": official,
            "default_tracks": ["access-controls"],
            "tier": "primary",
            "role": "platform-docs",
        })
    (root / "sources.yaml").write_text(yaml.safe_dump(payload))


def candidate(number, *, date=PUBLICATION_TIME, host="cloudflare.com", title=None):
    return CandidateItem(
        guid=f"item-{number}",
        title=title or f"Official crawler update {number}",
        published_at=date,
        url=f"https://{host}/update/{number}",
        summary=f"<p>Official update {number} about bots.</p>",
        body="",
    )


def publications(root):
    return [json.loads(path.read_text()) for path in (root / "content/news").glob("*.json")]


def feed(items):
    return FetchResult(mode=ResultMode.PER_ITEM, items=items)


async def test_silent_baseline_and_quiet_rerun(tmp_path, monkeypatch):
    configure(tmp_path, SOURCE)

    async def fetch(source, since, seen):
        return feed([candidate(1, date=BASELINE_TIME)])

    monkeypatch.setattr(news, "fetch_rss_feed", fetch)
    requests = []
    async with httpx.AsyncClient(transport=httpx.MockTransport(requests.append)) as client:
        first = await news.run_news(tmp_path, BASELINE_TIME, client)
        state = tmp_path / "data/news-state.json"
        saved = state.read_bytes()
        checked = await news.run_news(tmp_path, PUBLICATION_TIME, client)

    assert first.published == checked.published == 0
    assert state.read_bytes() == saved
    assert not requests
    assert not publications(tmp_path)


async def test_one_reserved_model_call_publishes_three_directly_and_rerun_is_quiet(
    tmp_path, monkeypatch,
):
    configure(tmp_path, SOURCE)
    items = [candidate(1, date=BASELINE_TIME)]

    async def fetch(source, since, seen):
        return feed(items.copy())

    monkeypatch.setattr(news, "fetch_rss_feed", fetch)
    requests = []
    reservations = []

    def respond(request):
        requests.append(str(request.url))
        data = json.loads(request.content)
        if str(request.url) == news.RESERVATION_URL:
            reservations.extend(data["items"])
            assert data["day"] == "2026-11-28"
            assert len(request.content) <= 24_000
            assert request.headers["x-lab-token"] == "budget-fixture"
            return httpx.Response(200, json={"reserved": True})

        assert len(reservations) == 3
        assert request.headers["x-goog-api-key"] == "gemini-fixture"
        assert data["generationConfig"]["maxOutputTokens"] == 1_024
        assert data["generationConfig"]["thinkingConfig"]["thinkingLevel"] == "MINIMAL"
        assert "tools" not in data
        prompt = json.loads(data["contents"][0]["parts"][0]["text"])
        summaries = [{"id": item["id"], "summary": "Bounded summary."} for item in prompt]
        return httpx.Response(200, json={
            "candidates": [{
                "finishReason": "STOP",
                "content": {"parts": [{"text": json.dumps(summaries)}]},
            }],
            "usageMetadata": {"promptTokenCount": 110, "candidatesTokenCount": 30},
        })

    async with httpx.AsyncClient(transport=httpx.MockTransport(respond)) as client:
        await news.run_news(tmp_path, BASELINE_TIME, client)
        items.extend(candidate(number) for number in range(2, 7))
        stats = await news.run_news(
            tmp_path, PUBLICATION_TIME, client,
            budget_token="budget-fixture", model_key="gemini-fixture",
        )
        second = await news.run_news(
            tmp_path, PUBLICATION_TIME + timedelta(minutes=15), client,
            budget_token="budget-fixture", model_key="gemini-fixture",
        )

    assert requests == [news.RESERVATION_URL, news.GENERATION_URL]
    assert (stats.published, stats.model_calls) == (3, 1)
    assert (stats.input_tokens, stats.output_tokens) == (110, 30)
    assert second.published == second.model_calls == 0
    assert all(item["summary_kind"] == "gemini" for item in publications(tmp_path))


async def test_model_failure_and_source_failure_still_publish_eligible_fallback(
    tmp_path, monkeypatch,
):
    configure(tmp_path, SOURCE, "openai-blog")
    items = [candidate(1, date=BASELINE_TIME)]

    async def fetch(source, since, seen):
        if source.slug != SOURCE:
            raise httpx.NetworkError("fixture")
        return feed(items.copy())

    attempts = []

    def respond(request):
        attempts.append(str(request.url))
        if str(request.url) == news.RESERVATION_URL:
            return httpx.Response(200, json={"reserved": True})
        return httpx.Response(429)

    monkeypatch.setattr(news, "fetch_rss_feed", fetch)
    async with httpx.AsyncClient(transport=httpx.MockTransport(respond)) as client:
        await news.run_news(tmp_path, BASELINE_TIME, client)
        items.extend([
            candidate(2, host="not-cloudflare.example"),
            candidate(3, date=BASELINE_TIME - timedelta(days=1)),
            candidate(4, date=None),
        ])
        stats = await news.run_news(
            tmp_path, PUBLICATION_TIME, client, budget_token="token", model_key="key",
        )
    [item] = publications(tmp_path)
    assert attempts == [news.RESERVATION_URL, news.GENERATION_URL]
    assert (stats.failed_sources, stats.published, stats.model_calls) == (1, 1, 1)
    assert item["summary_kind"] == "source"
    assert item["summary"] == "Official update 4 about bots."
    assert item["published_at"] is None
    assert item["detected_at"] == PUBLICATION_TIME.isoformat()


async def test_already_reserved_batch_falls_back_without_contacting_model(tmp_path, monkeypatch):
    configure(tmp_path, SOURCE)
    items = [candidate(1, date=BASELINE_TIME)]

    async def fetch(source, since, seen):
        return feed(items.copy())

    def respond(request):
        assert str(request.url) == news.RESERVATION_URL
        return httpx.Response(200, json={"reserved": False})

    monkeypatch.setattr(news, "fetch_rss_feed", fetch)
    async with httpx.AsyncClient(transport=httpx.MockTransport(respond)) as client:
        await news.run_news(tmp_path, BASELINE_TIME, client)
        items.append(candidate(2))
        stats = await news.run_news(
            tmp_path, PUBLICATION_TIME, client, budget_token="token", model_key="key",
        )

    assert (stats.published, stats.model_calls) == (1, 0)
    assert all(item["summary_kind"] == "source" for item in publications(tmp_path))


async def test_crossing_midnight_after_a_reservation_does_not_send_model_request(
    tmp_path, monkeypatch,
):
    configure(tmp_path, SOURCE)
    items = [candidate(1, date=BASELINE_TIME)]

    async def fetch(source, since, seen):
        return feed(items.copy())

    def respond(request):
        assert str(request.url) == news.RESERVATION_URL
        return httpx.Response(200, json={"reserved": True})

    monkeypatch.setattr(news, "fetch_rss_feed", fetch)
    async with httpx.AsyncClient(transport=httpx.MockTransport(respond)) as client:
        await news.run_news(tmp_path, BASELINE_TIME, client)
        items.append(candidate(2))
        stats = await news.run_news(
            tmp_path, PUBLICATION_TIME, client, budget_token="token", model_key="key",
            read_clock=lambda: PUBLICATION_TIME + timedelta(days=1),
        )

    assert (stats.published, stats.model_calls) == (1, 0)
