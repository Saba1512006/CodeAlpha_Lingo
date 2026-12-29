"""Local Lingo demo server. Run with Python 3.9+."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlencode, urlsplit, parse_qs
from urllib.request import urlopen
from pathlib import Path
import os, re, subprocess, sys
os.chdir(Path(__file__).parent)

LOCAL_FIRST = set("as az be eo fa ga gd gn gom haw ht hy ka kk ku ky lb mi mk mt om or sd sl ti tk tt ug uz".split())

class Handler(SimpleHTTPRequestHandler):
    def log_request(self, *args):
        pass  # Keep translation text out of access logs.

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path in ('/', '/index.html', '/app.js'):
            return super().do_GET()
        if url.path == '/speech':
            args = parse_qs(url.query)
            lang, text = [args.get(k, [''])[0] for k in ('tl','q')]
            if not re.fullmatch('[a-zA-Z-]{2,12}', lang) or not 0 < len(text) <= 200:
                return self.send_error(400)
            # Use a matching offline voice if the network service has no audio.
            body = None
            if lang not in LOCAL_FIRST:
                query = urlencode(dict(ie='UTF-8', client='tw-ob', tl=lang, q=text))
                try:
                    with urlopen('https://translate.googleapis.com/translate_tts?' + query, timeout=8) as response:
                        if response.headers.get_content_type().startswith('audio/'):
                            body = response.read()
                except OSError:
                    pass
            mime = 'audio/mpeg'
            if not body:
                voice = {'gom':'kok', 'zh-CN':'cmn', 'iw':'he', 'no':'nb'}.get(lang,lang)
                try:
                    body = subprocess.run(
                        [sys.executable, 'voice.py', voice], input=text.encode(),
                        stdout=subprocess.PIPE, timeout=5, check=True
                    ).stdout
                    mime = 'audio/wav'
                except (OSError, subprocess.SubprocessError):
                    return self.send_error(503)
            self.send_response(200)
            self.send_header('Content-Type', mime)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(body)
            return
        if url.path != '/translate':
            return self.send_error(404)
        args = parse_qs(url.query)
        a, b, text = [args.get(k, [''])[0] for k in ('sl','tl','q')]
        if not (all(re.fullmatch('[a-zA-Z-]{2,12}', lang) for lang in (a,b))
                and 0 < len(text.encode()) <= 1500):
            return self.send_error(400)
        query = urlencode(dict(client='gtx',sl=a,tl=b,dt='t',q=text))
        try:
            with urlopen('https://translate.googleapis.com/translate_a/single?' + query, timeout=12) as response:
                body = response.read()
        except OSError:
            return self.send_error(502)
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(body)

if __name__ == '__main__':
    print('Open http://localhost:8060')
    ThreadingHTTPServer(('127.0.0.1',8060),Handler).serve_forever()
