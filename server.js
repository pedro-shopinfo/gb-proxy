import http from "http";
import httpProxy from "http-proxy";

const target = process.env.TARGET; // URL interna da API GrowthBook
if (!target) {
  throw new Error("Defina TARGET com o host interno do GrowthBook");
}

const proxy = httpProxy.createProxyServer({ changeOrigin: true, ws: true });

const server = http.createServer((req, res) => {
  proxy.web(req, res, { target }, (err) => {
    res.writeHead(502);
    res.end("Bad gateway");
  });
});

server.on("upgrade", (req, socket, head) => {
  proxy.ws(req, socket, head, { target });
});

const port = process.env.PORT || 8080;
server.listen(port, "0.0.0.0", () =>
  console.log("Proxy rodando na porta", port, "->", target)
);
