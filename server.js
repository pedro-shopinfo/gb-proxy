import http from "http";
import httpProxy from "http-proxy";

const target = process.env.TARGET;
if (!target) {
  throw new Error("Defina a variável TARGET com o host interno do GrowthBook");
}

console.log("Iniciando proxy...");
console.log("TARGET configurado como:", target);

const proxy = httpProxy.createProxyServer({ changeOrigin: true, ws: true });

proxy.on("proxyReq", (proxyReq, req) => {
  console.log(`[ProxyReq] ${req.method} ${req.url} -> ${target}`);
});

proxy.on("proxyRes", (proxyRes, req, res) => {
  console.log(`[ProxyRes] ${req.method} ${req.url} -> status ${proxyRes.statusCode}`);
});

proxy.on("error", (err, req, res) => {
  console.error("[ProxyError]", err.message);
  if (!res.headersSent) {
    res.writeHead(502, { "Content-Type": "application/json" });
  }
  res.end(JSON.stringify({ error: "Proxy error", details: err.message }));
});

const server = http.createServer((req, res) => {
  console.log(`[Request] ${req.method} ${req.url}`);
  proxy.web(req, res, { target }, (err) => {
    console.error("[ProxyCallbackError]", err.message);
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Proxy callback error", details: err.message }));
  });
});

server.on("upgrade", (req, socket, head) => {
  console.log(`[Upgrade] WS ${req.url}`);
  proxy.ws(req, socket, head, { target });
});

const port = process.env.PORT || 8080;
server.listen(port, "0.0.0.0", () => {
  console.log(`Proxy rodando em 0.0.0.0:${port} -> encaminhando para ${target}`);
});
