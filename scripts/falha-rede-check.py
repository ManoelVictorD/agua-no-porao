"""Injecao de falha de rede do heartbeat do no (baseline A132).

Equivalente gratuito ao toxiproxy para esta superficie: servidor HTTP
local descartavel simula latencia, corte e timeout na rota de
heartbeat, provando retry com limite e degradacao visivel. O buzzer
local nunca depende da rede; o que se prova aqui e que o aviso remoto
falha nomeado, sem travar e sem sucesso silencioso.
Uso: python3 scripts/falha-rede-check.py
"""
from __future__ import annotations
import http.server, socket, sys, threading, time
import urllib.error, urllib.request

TENTATIVAS_MAX = 3

class HeartbeatSemResposta(RuntimeError):
    pass

class Manipulador(http.server.BaseHTTPRequestHandler):
    cortes = 2
    def log_message(self, *args):
        pass
    def do_GET(self):
        if self.path == "/heartbeat-latencia":
            time.sleep(0.4)
            corpo = b'{"heartbeat": true, "via": "latencia"}'
        elif self.path == "/heartbeat-corte":
            if Manipulador.cortes > 0:
                Manipulador.cortes -= 1
                self.connection.shutdown(socket.SHUT_RDWR)
                self.connection.close()
                return
            corpo = b'{"heartbeat": true, "via": "apos_corte"}'
        elif self.path == "/heartbeat-lento":
            time.sleep(3)
            corpo = b'{"heartbeat": true, "via": "tarde"}'
        else:
            self.send_response(404); self.end_headers(); return
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

def buscar(url, timeout):
    if not url.startswith("http://127.0.0.1:"):
        raise HeartbeatSemResposta(f"URL fora da allowlist local: {url}")
    ultimo = None
    for tentativa in range(1, TENTATIVAS_MAX + 1):
        abridor = urllib.request.OpenerDirector()
        abridor.add_handler(urllib.request.HTTPHandler())
        abridor.add_handler(urllib.request.HTTPDefaultErrorHandler())
        abridor.add_handler(urllib.request.HTTPErrorProcessor())
        try:
            with abridor.open(url, timeout=timeout) as resp:
                return resp.read()
        except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as erro:
            ultimo = erro
            if tentativa < TENTATIVAS_MAX:
                time.sleep(0.1 * tentativa)
    raise HeartbeatSemResposta(f"heartbeat sem resposta apos {TENTATIVAS_MAX} tentativas: {ultimo}")

def main():
    servidor = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Manipulador)
    porta = servidor.server_address[1]
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{porta}"
    falhas = []
    try:
        if b"latencia" not in buscar(base + "/heartbeat-latencia", 2):
            falhas.append("latencia dentro do limite nao entregou heartbeat")
        if b"apos_corte" not in buscar(base + "/heartbeat-corte", 2):
            falhas.append("corte nao foi superado pelo retry limitado")
        inicio = time.monotonic()
        try:
            buscar(base + "/heartbeat-lento", 0.5)
            falhas.append("timeout nao estourou no limite declarado")
        except HeartbeatSemResposta:
            if time.monotonic() - inicio > 5:
                falhas.append("timeout demorou demais para falhar visivel")
    finally:
        servidor.shutdown(); servidor.server_close()
    if falhas:
        print("REPROVADO: " + "; ".join(falhas)); return 1
    print("APROVADO: simula latencia, corte e timeout do heartbeat; retry limitado e degradacao visivel provados.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
