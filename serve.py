from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import sys
port=int(sys.argv[1]) if len(sys.argv)>1 else 8733
print(f'Open http://localhost:{port}',flush=True)
ThreadingHTTPServer(('127.0.0.1',port),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).parent/'public'))).serve_forever()
