// Confere arquivos, cardápio e segurança sem abrir o navegador.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), vm = require("vm");
const { RAIZ } = require("./servidor");
const le = f => fs.readFileSync(path.join(RAIZ, f), "utf8"), existe = f => fs.existsSync(path.join(RAIZ, f));
let falhas = 0;
const ok = (nome, certo, extra = "") => { if (!certo) falhas++; console.log(`${certo ? "OK   " : "FALHA"} ${nome} ${certo ? "" : extra}`); };

const html = le("index.html"), css = le("estilo.css"), janela = {};
vm.runInNewContext(le("config.js"), { window: janela });
const casa = janela.CASA, itens = casa.cardapio.flatMap(g => g.itens), ids = itens.map(i => i.id);

const citados = [...html.matchAll(/(?:src|srcset|href)="((?:img|f|fontes)\/[^"]+|[\w-]+\.(?:js|css))"/g)].map(m => m[1])
  .concat([...css.matchAll(/url\((fontes\/[^)]+)\)/g)].map(m => m[1]), itens.map(i => "img/" + i.foto), ["f/entrada-p.mp4", "f/entrada-h.mp4", "404.html", "robots.txt"]);
for (const l of ["p", "h"]) for (let n = 1; n <= 96; n++) citados.push(`f/${l}${String(n).padStart(2, "0")}.avif`);
ok("todos os arquivos citados existem", citados.every(existe), citados.filter(f => !existe(f)).join(", "));
ok("ids do cardápio sem repetição", new Set(ids).size === ids.length);
ok("destaques existem no cardápio", casa.destaques.every(d => ids.includes(d)));
ok("todo item tem preço válido", itens.every(i => (i.tamanhos ? i.tamanhos.map(t => t[1]) : [i.preco]).every(p => typeof p === "number" && p > 0)));
ok("WhatsApp só com dígitos e DDI 55", /^55\d{10,11}$/.test(casa.whatsapp));
ok("telefone visível é o mesmo do WhatsApp", casa.whatsapp.endsWith(casa.telefone.replace(/\D/g, "")));
ok("um único h1 e ids únicos", html.match(/<h1/g).length === 1 && (l => new Set(l).size === l.length)([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1])));
ok("site modelo fica fora do Google", !casa.siteModelo || /name="robots" content="noindex"/.test(html));

const csp = JSON.parse(le("vercel.json")).headers.flatMap(r => r.headers).find(h => h.key === "Content-Security-Policy").value;
for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  const sha = "sha256-" + crypto.createHash("sha256").update(script.replace(/\r\n/g, "\n")).digest("base64");
  ok("assinatura do script no vercel.json", csp.includes(`'${sha}'`), "use '" + sha + "'");
}
process.exit(falhas ? 1 : 0);
