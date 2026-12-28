// Servidor local que aplica os mesmos cabeçalhos do vercel.json. Uso: node testes/servidor.js 4173
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const RAIZ = path.join(__dirname, "..", "site");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".avif": "image/avif", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4", ".png": "image/png", ".jpg": "image/jpeg", ".txt": "text/plain; charset=utf-8" };

function servir(porta = 0) {
  const regras = JSON.parse(fs.readFileSync(path.join(RAIZ, "vercel.json"), "utf8")).headers;
  const servidor = http.createServer((req, res) => {
    let url;
    try { url = decodeURIComponent(req.url.split("?")[0]); } catch { res.writeHead(400).end(); return; }
    let arquivo = path.join(RAIZ, url === "/" ? "index.html" : url), status = 200;
    if (!arquivo.startsWith(RAIZ + path.sep)) { res.writeHead(403).end(); return; }
    if (!fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) { status = 404; arquivo = path.join(RAIZ, "404.html"); }
    let corpo = fs.readFileSync(arquivo);
    const ext = path.extname(arquivo), cab = { "Content-Type": TIPOS[ext] || "application/octet-stream", "Cache-Control": "public, max-age=0, must-revalidate" };
    for (const r of regras) if (new RegExp("^" + r.source + "$").test(url)) for (const h of r.headers) cab[h.key] = h.value;
    const faixa = /bytes=(\d+)-(\d*)/.exec(req.headers.range || "");
    if (faixa && ext === ".mp4") {
      const de = +faixa[1], ate = faixa[2] ? +faixa[2] : corpo.length - 1;
      cab["Content-Range"] = `bytes ${de}-${ate}/${corpo.length}`; cab["Accept-Ranges"] = "bytes"; corpo = corpo.subarray(de, ate + 1); status = 206;
    } else if (/html|js|css|txt/.test(ext) && /br/.test(req.headers["accept-encoding"] || "")) {
      corpo = zlib.brotliCompressSync(corpo, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); cab["Content-Encoding"] = "br";
    }
    cab["Content-Length"] = corpo.length;
    res.writeHead(status, cab); res.end(corpo);
  });
  return new Promise((ok, erro) => { servidor.once("error", erro); servidor.listen(porta, "127.0.0.1", () => ok(servidor)); });
}
module.exports = { servir, RAIZ };
if (require.main === module) servir(+process.argv[2] || 4173).then(s => console.log(`http://localhost:${s.address().port}`));
