"""COLD CASE: the film's local takes server (Phase 7). Run from the repo root:

    python3 the-files/film/takes.py

Listens on 127.0.0.1:8939. POST /save?name=FILE writes the body to build/film/FILE (git-ignored): the
film mode, the emulator and the cutter send their takes here. GET serves build/film/ and the-files/film/, so
the cutter opens at http://127.0.0.1:8939/the-files/film/cut.html and reads the takes from the same place."""
import http.server, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'build', 'film')
os.makedirs(OUT, exist_ok=True)


class Takes(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        if not (self.path.startswith('/build/film/') or self.path.startswith('/the-files/film/')):
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self):
        m = re.search(r'name=([\w.\-]+)', self.path)
        data = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        if m:
            with open(os.path.join(OUT, m.group(1)), 'wb') as f:
                f.write(data)
        self.send_response(200 if m else 400)
        self.end_headers()
        self.wfile.write(str(len(data)).encode())


http.server.ThreadingHTTPServer(('127.0.0.1', 8939), Takes).serve_forever()
