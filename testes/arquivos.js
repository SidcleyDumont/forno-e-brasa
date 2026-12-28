// Confere arquivos, dados e segurança sem abrir o navegador.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), vm = require("vm");
const { RAIZ } = require("./servidor");
const le = f => fs.readFileSync(path.join(RAIZ, f), "utf8"), existe = f => fs.existsSync(path.join(RAIZ, f));
let falhas = 0;
const ok = (nome, certo, extra = "") => { if (!certo) falhas++; console.log(`${certo ? "OK   " : "FALHA"} ${nome} ${certo ? "" : extra}`); };

const html = le("index.html"), css = le("estilo.css"), janela = {};
vm.runInNewContext(le("config.js"), { window: janela });
const casa = janela.CASA;

const citados = [...html.matchAll(/(?:src|srcset|href)="((?:img|f|fontes)\/[^"]+|[\w-]+\.(?:js|css))"/g)].map(m => m[1])
  .concat([...css.matchAll(/url\((fontes\/[^)]+)\)/g)].map(m => m[1]), casa.destaques.map(i => "img/" + i.foto), ["f/entrada-p.mp4", "f/entrada-h.mp4", "404.html", "robots.txt"]);
for (const l of ["p", "h"]) for (let n = 1; n <= 96; n++) citados.push(`f/${l}${String(n).padStart(2, "0")}.avif`);
ok("todos os arquivos citados existem", citados.every(existe), citados.filter(f => !existe(f)).join(", "));
const sobra = fs.readdirSync(path.join(RAIZ, "img")).filter(f => !f.endsWith(".webp") && !(html + le("config.js") + le("404.html")).includes(f));
if (sobra.length) console.log("AVISO fotos sem uso em site/img: " + sobra.join(", "));
const avifs = ["f", "img"].flatMap(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith(".avif")).map(f => d + "/" + f));
ok("toda foto AVIF tem reserva em WebP", avifs.every(f => existe(f.replace(".avif", ".webp"))), avifs.filter(f => !existe(f.replace(".avif", ".webp"))).join(", "));
const oficial = (/rel="canonical" href="([^"]+)"/.exec(html) || [])[1];
ok("endereço oficial e compartilhamento apontam para o mesmo site", html.includes(`og:url" content="${oficial}"`) && html.includes(`og:image" content="${oficial}img/compartilhar.jpg"`));
ok("vitrine sem preço e sem cardápio", !casa.cardapio && casa.destaques.every(d => d.nome && d.texto && !("preco" in d) && !("tamanhos" in d)));
ok("sem carrinho nem formulário de pedido", !/carrinho|data-add|<form|localStorage\.setItem\("carr/i.test(html + le("app.js")));
const url = casa.pedefacil || "";
ok("endereço do PedeFácil válido", url ? /^https:\/\/[^/\s]+\/[^/\s]+/.test(url) : casa.siteModelo, url ? "use https:// com o endereço da casa" : "cliente real precisa do endereço");
ok("cliente real não usa loja de testes", casa.siteModelo || !casa.pedidoTeste);
if (url && casa.pedidoTeste) console.log("AVISO MODO DE TESTE: os botões abrem " + url);
if (!url) console.log("AVISO PENDENTE: falta o endereço do PedeFácil em site/config.js");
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
