"""OpenAI Responses API transport. Credentials stay on the local server."""
import json
import ssl
import urllib.error
import urllib.request


class ProviderError(Exception):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def openai_response(key, model, task, schema, instructions, context):
    payload = {
        "model": model,
        "store": False,
        "max_output_tokens": 2200,
        "instructions": instructions,
        "input": json.dumps(context, ensure_ascii=False),
        "text": {"format": {"name": task, "type": "json_schema", "strict": True, "schema": schema}},
    }
    if model.startswith("gpt-5"):
        payload["reasoning"] = {"effort": "low"}
    request = urllib.request.Request(
        "https://api.openai.com/v1/responses", data=json.dumps(payload).encode(),
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"}, method="POST",
    )
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=12) as response:
            result = json.loads(response.read(2_000_000))
    except urllib.error.HTTPError as error:
        # Read only the provider error code. Raw messages may contain credentials.
        try:
            body = json.loads(error.read(65_536))
            code = body.get("error", {}).get("code") if isinstance(body, dict) else None
        except (AttributeError, OSError, ValueError):
            code = None
        finally:
            error.close()
        if code == "insufficient_quota":
            kind = "insufficient_quota"
        elif code in ("model_not_found", "model_access_denied") or error.code in (403, 404):
            kind = "model_access"
        else:
            kind = {400: "provider_request_error", 401: "auth_error",
                    429: "rate_limited"}.get(error.code, "unavailable")
        raise ProviderError(kind) from None
    except (OSError, ValueError) as error:
        reason = error.reason if isinstance(error, urllib.error.URLError) else error
        if isinstance(reason, TimeoutError):
            kind = "timeout"
        elif isinstance(reason, ssl.SSLError):
            kind = "tls_error"
        elif isinstance(error, OSError):
            kind = "network_error"
        else:
            kind = "invalid_output"
        raise ProviderError(kind) from None

    content = [part for item in result.get("output", []) if item.get("type") == "message"
               for part in item.get("content", [])]
    if any(part.get("type") == "refusal" for part in content):
        raise ProviderError("refused")
    texts = [part.get("text") for part in content if part.get("type") == "output_text"]
    if result.get("status") != "completed" or len(texts) != 1 or not isinstance(texts[0], str):
        raise ProviderError("invalid_output")
    try:
        return json.loads(texts[0])
    except ValueError:
        raise ProviderError("invalid_output") from None
