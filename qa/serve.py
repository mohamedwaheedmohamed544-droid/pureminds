import http.server, sys, os, functools
port=int(sys.argv[2])
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self): self.send_header('Cache-Control','no-cache'); super().end_headers()
    def handle(self):
        try: super().handle()
        except (BrokenPipeError, ConnectionResetError): pass
http.server.ThreadingHTTPServer.allow_reuse_address=True
http.server.ThreadingHTTPServer(("127.0.0.1",port),functools.partial(H,directory=sys.argv[1])).serve_forever()
