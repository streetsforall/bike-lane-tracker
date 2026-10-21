from requests.adapters import HTTPAdapter

from src.clients import SESSION


def test_session_retries_transient_errors_for_get_and_post():
    adapter = SESSION.get_adapter("https://example.com")
    assert isinstance(adapter, HTTPAdapter)
    retry = adapter.max_retries

    assert retry.is_retry("GET", 502)
    # Socrata queries are POSTs, so they must be retried too.
    assert retry.is_retry("POST", 502)
    assert retry.is_retry("GET", 429)
    assert not retry.is_retry("GET", 404)
