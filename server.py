#!/usr/bin/env python3
import http.server
import json
import os
import sys
from urllib.parse import parse_qs, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BANK_PROGRESS_FILES = {
    "pdf76": os.path.join(BASE_DIR, "saved_progress.json"),
    "realistic76": os.path.join(BASE_DIR, "saved_progress_realistic76.json"),
}


def resolve_progress_file(path):
    """Return the progress JSON file path for the requested ?bank= query param."""
    query = parse_qs(urlparse(path).query)
    bank = (query.get("bank") or ["pdf76"])[0]
    return BANK_PROGRESS_FILES.get(bank, BANK_PROGRESS_FILES["pdf76"])


class ExamRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def do_GET(self):
        if self.path.startswith("/api/progress"):
            progress_file = resolve_progress_file(self.path)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if os.path.isfile(progress_file):
                with open(progress_file, "rb") as f:
                    self.wfile.write(f.read())
            else:
                self.wfile.write(b"{}")
            return
        super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/progress"):
            progress_file = resolve_progress_file(self.path)
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                parsed = json.loads(raw.decode("utf-8"))
                with open(progress_file, "w", encoding="utf-8") as f:
                    json.dump(parsed, f, indent=2)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(b'{"ok":true}')
            except Exception as exc:
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(exc)}).encode("utf-8"))
            return
        self.send_response(404)
        self.end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8089
    server = http.server.ThreadingHTTPServer(("", port), ExamRequestHandler)
    print(f"Serving NSE 4 Practice Exam on http://localhost:{port}")
    server.serve_forever()
