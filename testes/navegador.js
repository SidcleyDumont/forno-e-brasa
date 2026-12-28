// Usa o site como um visitante, no Chrome. Nenhuma mensagem ou pedido é enviado.
// Uso: node testes/navegador.js [endereço]   (sem endereço, testa a pasta site)
const { chromium } = require("playwright-core"), fs = require("fs"), path = require("path"), vm = require("vm");
const { servir, RAIZ } = require("./servidor");
const janela = {}; vm.runInNewContext(fs.readFileSync(path.join(RAIZ, "config.js"), "utf8"), { window: janela });
const CASA = janela.CASA;
const TELAS = { "1920x1080": 0, "1366x768": 0, "1100x700": 0, "900x700": 0, "1024x768": 1, "1280x800": 1, "768x1024": 1, "390x844": 1, "360x740": 1, "320x568": 1 };
let falhas = 0;

async function abre(b, tela, extra = {}) {
  const [width, height] = tela.split("x").map(Number), toque = !!TELAS[tela];
  const c = await b.newContext({ viewport: { width, height }, isMobile: toque, hasTouch: toque, reducedMotion: "no-preference", ...extra });
  await c.route(/wa\.me|whatsapp\.com/, r => r.abort());
  const p = await c.newPage(), erros = []; p.setDefaultTimeout(8000);
  p.on("pageerror", e => erros.push(e.message));
  p.on("console", m => { if (m.type() === "error" && !/ERR_FAILED|vercel\.live/.test(m.text())) erros.push(m.text()); });
  p.on("response", r => { if (r.status() >= 400 && !/vercel\.live|_vercel/.test(r.url())) erros.push(r.status() + " " + r.url()); });
  const ok = (nome, certo, info = "") => { if (!certo) falhas++; console.log(`${certo ? "OK   " : "FALHA"} [${tela}] ${nome} ${certo ? "" : info}`); };
  return { c, p, erros, ok };
}
async function visita(b, url, tela) {
  const toque = parseInt(tela) < 800, { c, p, erros, ok } = await abre(b, tela);
  await p.goto(url); await p.waitForTimeout(5000);
  ok("abertura cabe na primeira tela", await p.evaluate(() => [...document.querySelectorAll(".capa h1,.capa p,.capa .bt")].every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })));

  const rola = async f => { await p.evaluate(f => { const e = document.querySelector("#inicio"); scrollTo({ top: (e.offsetHeight - innerHeight) * f, behavior: "instant" }); }, f); await p.waitForTimeout(1300); };
  const quadro = () => p.evaluate(() => { const x = Object.assign(document.createElement("canvas"), { width: 64, height: 40 }).getContext("2d"); x.drawImage(document.querySelector("#quadro"), 0, 0, 64, 40); return [...x.getImageData(0, 0, 64, 40).data]; });
  const dif = (a, z) => a.reduce((s, v, i) => s + Math.abs(v - z[i]), 0) / a.length;
  await rola(.45); const ida = await quadro(); await rola(.9); const outra = await quadro(); await rola(.45);
  ok("filme anda e volta igual", dif(ida, await quadro()) < 1 && dif(ida, outra) > 5);

  for (const s of ["#destaques", "#diferenciais", "#ambiente", "#depoimentos", "#contato", ".final", "footer"]) { await p.evaluate(s => document.querySelector(s).scrollIntoView({ behavior: "instant" }), s); await p.waitForTimeout(250); }
  ok("sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.evaluate(() => document.querySelector(".trilho").scrollIntoView({ block: "center", behavior: "instant" })); await p.mouse.move(1, 1);
  const ponto = () => p.evaluate(() => [...document.querySelectorAll(".pontos button")].findIndex(e => e.getAttribute("aria-current") === "true"));
  const antes = await ponto(); await p.waitForTimeout(6500); ok("carrossel avança sozinho", await ponto() !== antes);

  ok("vitrine só mostra", await p.locator(".prato").count() === CASA.destaques.length && await p.locator(".prato button, .prato a").count() === 0 && !/R\$/.test(await p.textContent("body")));
  ok("topo inteiro em uma linha", await p.evaluate(() => [...document.querySelectorAll("header > a, header > button, header nav a")].filter(e => e.checkVisibility({ visibilityProperty: true })).every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= 60 && r.right <= innerWidth; })));
  const pedidos = p.locator("[data-pedido]"), total = await pedidos.count();
  ok("todo botão principal diz FAZER MEU PEDIDO", total === 6 && (await pedidos.allTextContents()).every(x => x === "FAZER MEU PEDIDO"), total);
  const alvos = [[".capa [data-pedido]", "#inicio"], [".final [data-pedido]", ".final"], [toque ? ".d-card" : ".b-pedido", "#diferenciais"]];
  if (!toque) alvos.push([".legenda [data-pedido]", null], [".controle [data-pedido]", "#destaques"]);
  let idas = [], certos = 0;
  if (CASA.pedefacil) await p.route(CASA.pedefacil, r => { idas.push(r.request().url()); r.fulfill({ status: 204 }); }); // confere o destino sem sair da página
  for (const [alvo, onde] of alvos) {
    if (onde) await p.evaluate(s => document.querySelector(s).scrollIntoView({ behavior: "instant" }), onde); else await rola(.9);
    await p.waitForTimeout(700); const n = idas.length; await p.locator(alvo).click(); await p.waitForTimeout(300);
    if (CASA.pedefacil) certos += idas.length === n + 1 && idas[n] === CASA.pedefacil;
    else { certos += await p.isVisible("#d-pedido"); await p.click("[data-fecha]"); }
  }
  ok(`${alvos.length} botões clicados ${CASA.pedefacil ? "abrem o endereço configurado" : "avisam que a integração está pendente"}`, certos === alvos.length, certos + " " + idas.join());
  ok("todos os 6 botões têm o mesmo destino", !CASA.pedefacil || (await pedidos.evaluateAll(l => l.map(e => e.getAttribute("href")))).every(h => h === CASA.pedefacil));
  ok("aviso de loja de testes no rodapé", await p.locator("footer .teste").count() === (CASA.pedefacil && CASA.pedidoTeste ? 1 : 0));
  const zaps = await p.locator("[data-zap]").evaluateAll(l => l.map(e => decodeURIComponent(e.href)));
  ok("WhatsApp só para dúvidas", zaps.length === 3 && zaps.every(z => z.startsWith("https://wa.me/" + CASA.whatsapp) && /dúvida/.test(z) && !/pedido/i.test(z)), zaps.join());
  if (await p.isVisible(".b-menu")) await p.click(".b-menu");
  await p.click('#menu a[href="#contato"]'); await p.waitForTimeout(1500);
  ok("menu leva à seção", await p.evaluate(() => { const y = document.querySelector("#contato").getBoundingClientRect().top; return y > -5 && y < innerHeight / 2; }));
  ok("aparelho atual usa AVIF", await p.evaluate(() => { const l = performance.getEntriesByType("resource").map(e => e.name); return l.some(n => /\.avif$/.test(n)) && !l.some(n => /\.webp$/.test(n)); }));
  ok("console limpo", !erros.length, erros.slice(0, 4).join(" | "));
  await c.close();
}

async function regras(b, url) {
  const { c, p, ok } = await abre(b, "390x844");
  const config = fs.readFileSync(path.join(RAIZ, "config.js"), "utf8"); let troca = t => t;
  await p.route("**/config.js", r => r.fulfill({ contentType: "text/javascript", body: troca(config) }));
  const as = async (hora, t = x => x) => { troca = t; await p.clock.setFixedTime(new Date(`2026-12-27T${hora}:00-03:00`)); await p.goto(url); return p.textContent(".aberto"); };
  ok("aberto às 18h, fechado às 10h", /^Aberto/.test(await as("18:00")) && /^Fechado/.test(await as("10:00")));
  const tarde = t => t.replace(/fecha: \d+/, "fecha: 2");
  ok("casa que fecha às 2h", /^Aberto/.test(await as("01:00", tarde)) && /^Fechado/.test(await as("03:00", tarde)));
  const casa = "https://pedido.exemplo.test/casa", liga = u => t => t.replace(/pedefacil: "[^"]*"/, `pedefacil: "${u}"`);
  await as("18:00", liga(casa)); ok("endereço preenchido liga todos os botões", (await p.locator("[data-pedido]").evaluateAll(l => l.map(e => e.getAttribute("href")))).every(h => h === casa) && await p.locator(".pendente").count() === 0);
  let foi = ""; await p.route("https://pedido.exemplo.test/**", r => { foi = r.request().url(); r.fulfill({ contentType: "text/html", body: "ok" }); });
  await p.locator(".capa [data-pedido]").click(); await p.waitForTimeout(500); ok("clique abre o endereço configurado", foi === casa, foi);
  await as("18:00", liga("javascript:alert(1)")); ok("endereço inválido é recusado", (await p.locator("[data-pedido]").first().getAttribute("href")) === "#");
  await as("18:00", liga("")); await p.locator(".capa [data-pedido]").click(); ok("sem endereço, avisa que está pendente", await p.isVisible("#d-pedido") && await p.locator(".pendente").count() === 1 && await p.locator(".teste").count() === 0);
  await as("18:00");
  ok("modelo não publica dados fictícios ao Google", await p.locator('script[type="application/ld+json"]').count() === 0);
  await as("18:00", t => t.replace("siteModelo: true", "siteModelo: false"));
  ok("cliente real publica Schema.org", JSON.parse(await p.locator('script[type="application/ld+json"]').textContent())["@type"] === "Restaurant");
  const r = await p.goto(url + "nao-existe"); ok("página 404 própria", r.status() === 404 && /não encontrada/.test(await p.textContent("h2")));
  await c.close();
  // tablet antigo: não abre AVIF nem tem janela nativa
  const velho = await abre(b, "768x1024"); await velho.c.route("**/*.avif", r => r.fulfill({ contentType: "image/avif", body: "x" }));
  await velho.c.addInitScript(() => { delete window.HTMLDialogElement; const d = document.createElement("dialog").constructor.prototype; delete d.showModal; delete d.close;
    const s = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src"); Object.defineProperty(HTMLImageElement.prototype, "src", { ...s, set(v) { s.set.call(this, /^data:image\/avif/.test(v) ? "data:image/avif;base64,eA==" : v); } }); });
  const v = velho.p; await v.goto(url + "?utm_source=chatgpt.com&utm_campaign=folheto#inicio"); await v.waitForTimeout(3500);
  velho.ok("sai só o marcador do ChatGPT", v.url() === url + "?utm_campaign=folheto#inicio", v.url());
  const cor = () => v.evaluate(() => { const x = Object.assign(document.createElement("canvas"), { width: 32, height: 32 }).getContext("2d"); x.drawImage(document.querySelector("#quadro"), 0, 0, 32, 32); return [...x.getImageData(0, 0, 32, 32).data]; });
  const vai = async f => { await v.evaluate(f => { const e = document.querySelector("#inicio"); scrollTo({ top: (e.offsetHeight - innerHeight) * f, behavior: "instant" }); }, f); await v.waitForTimeout(2000); return cor(); };
  const q1 = await vai(.3), q2 = await vai(.9);
  velho.ok("tablet sem AVIF: filme anda", q1.reduce((s, x, i) => s + Math.abs(x - q2[i]), 0) / q1.length > 5);
  for (const s of ["#destaques", "#diferenciais", "#ambiente", "#depoimentos", ".final"]) { await v.evaluate(s => document.querySelector(s).scrollIntoView({ behavior: "instant" }), s); await v.waitForTimeout(700); }
  velho.ok("tablet sem AVIF: nenhuma imagem quebrada", await v.evaluate(() => [...document.images].every(i => !i.complete || i.naturalWidth > 0)));
  if (!CASA.pedefacil) { await v.evaluate(() => scrollTo(0, 0)); await v.waitForTimeout(500); await v.locator(".capa [data-pedido]").click(); const abriu = await v.isVisible("#d-pedido"); await v.click("[data-fecha]"); velho.ok("tablet antigo: aviso abre e fecha", abriu && !await v.isVisible("#d-pedido")); }
  velho.ok("tablet antigo: sem erro de JavaScript", !velho.erros.length, velho.erros.slice(0, 3).join(" | ")); await velho.c.close();
  const parado = await abre(b, "1366x768", { reducedMotion: "reduce" }); await parado.p.goto(url); await parado.p.waitForTimeout(800);
  parado.ok("movimento reduzido respeitado", await parado.p.isVisible(".mover") && await parado.p.locator("video").count() === 0); await parado.c.close();
}

(async () => {
  const s = process.argv[2] ? null : await servir(), url = process.argv[2] || `http://127.0.0.1:${s.address().port}/`;
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const telas = Object.keys(TELAS);
    for (let i = 0; i < telas.length; i += 3) await Promise.all(telas.slice(i, i + 3).map(t => visita(b, url, t)));
    await regras(b, url);
  } catch (e) { falhas++; console.log("FALHA", e.message); }
  await b.close(); if (s) s.close();
  console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo"); process.exit(falhas ? 1 : 0);
})();
