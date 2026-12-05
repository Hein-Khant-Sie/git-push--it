#!/usr/bin/env python3
"""Serve the existing assets and a same-origin, loopback-only student AI endpoint."""
import argparse
import functools
import gzip
import http.server
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import threading
import webbrowser

from ai.catalog import PublicCatalog
from ai.provider import ProviderError, openai_response
from ai.service import handle

ROOT = Path(__file__).resolve().parent
ENDPOINT = "/api/student-ai"
MAX_BODY = 20_000


def settings():
    values = {}
    path = ROOT / ".env.local"
    if path.is_file():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            match = re.fullmatch(r'\s*(OPENAI_API_KEY|OPENAI_MODEL)\s*=\s*(.*?)\s*', line)
            if match:
                value = match[2]
                if value[:1] in ("'", '"') and value.endswith(value[0]):
                    value = value[1:-1]
                values[match[1]] = value
    key = os.environ.get("OPENAI_API_KEY", values.get("OPENAI_API_KEY", "")).strip()
    model = os.environ.get("OPENAI_MODEL", values.get("OPENAI_MODEL", "gpt-5-mini")).strip()
    return key if re.fullmatch(r"sk-[A-Za-z0-9_-]{24,}", key) else "", model or "gpt-5-mini"


class AiEndpoint:
    def __init__(self, key, model, temp, provider=None):
        self.provider = provider or (functools.partial(openai_response, key, model) if key else None)
        self.path = Path(temp) / "matching.sqlite"
        self.init_lock = threading.Lock()
        self.capacity = threading.BoundedSemaphore(2)

    def catalog(self):
        with self.init_lock:
            if not self.path.exists():
                archive = ROOT / "dist/assets/transfer-atlas-matching.sqlite.gz"
                staging = self.path.with_suffix(".tmp")
                try:
                    with gzip.open(archive, "rb") as source, staging.open("wb") as target:
                        shutil.copyfileobj(source, target)
                    staging.replace(self.path)
                finally:
                    staging.unlink(missing_ok=True)
        return PublicCatalog(self.path)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, endpoint, **kwargs):
        self.ai = endpoint
        super().__init__(*args, directory=str(ROOT / "dist"), **kwargs)

    def same_origin(self):
        host = self.headers.get("Host", "")
        expected = {f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"}
        origin = self.headers.get("Origin")
        return host in expected and (origin is None or origin == f"http://{host}")

    def reply(self, status, data):
        raw = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        try:
            self.wfile.write(raw)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self):
        if self.path == ENDPOINT:
            if not self.same_origin():
                return self.reply(403, {"error": "forbidden"})
            return self.reply(200, {"enabled": self.ai.provider is not None})
        super().do_GET()

    def do_POST(self):
        if self.path != ENDPOINT:
            return self.reply(404, {"error": "not_found"})
        if not self.same_origin() or self.headers.get("Origin") is None:
            return self.reply(403, {"error": "forbidden"})
        if self.headers.get_content_type() != "application/json":
            return self.reply(415, {"error": "invalid_request"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if not 0 < length <= MAX_BODY:
            self.close_connection = True
            return self.reply(413, {"error": "invalid_request"})
        try:
            payload = json.loads(self.rfile.read(length))
            if self.ai.provider is None:
                return self.reply(503, {"error": "unconfigured"})
            if not self.ai.capacity.acquire(blocking=False):
                return self.reply(429, {"error": "busy"})
            try:
                with self.ai.catalog() as catalog:
                    data = handle(payload, catalog, self.ai.provider)
            finally:
                self.ai.capacity.release()
            return self.reply(200, data)
        except ProviderError as error:
            return self.reply(502, {"error": str(error)})
        except (ValueError, TypeError, UnicodeError, RecursionError):
            return self.reply(400, {"error": "invalid_request"})
        except Exception:
            return self.reply(503, {"error": "unavailable"})

    def log_message(self, *args):
        # Requests and errors do not log bodies, search terms, or credentials.
        pass


def make_server(port, temp, provider=None):
    key, model = settings()
    endpoint = AiEndpoint(key, model, temp, provider)
    return http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, endpoint=endpoint))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=int(os.environ.get("TRANSFER_ATLAS_PORT", "8765")))
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="transfer-atlas-ai-") as temp, make_server(args.port, temp) as server:
        address = f"http://127.0.0.1:{server.server_port}/"
        print(f"Transfer Atlas: {address}", flush=True)
        print("Keep this terminal open. Press Control+C to stop.", flush=True)
        if not args.no_open:
            webbrowser.open(address)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
