(() => {
const C = window.CASA, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const calmo = document.documentElement.classList.contains("calmo");
const zap = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;

/* ---------- compatibilidade ---------- */
// o ChatGPT acrescenta este marcador aos links que mostra; sai só ele, as campanhas da casa ficam
try {
  const u = new URL(location.href);
  if (u.searchParams.get("utm_source") === "chatgpt.com") { u.searchParams.delete("utm_source"); history.replaceState(null, "", u.pathname + u.search + u.hash); }
} catch (e) {}
// aparelho que não abre AVIF (iPad com iOS 15 ou anterior, Android antigo) recebe as mesmas imagens em WebP
if (!window.HTMLDialogElement) document.documentElement.classList.add("sem-janela");
let FORMATO = "avif";
const semAvif = new Image();
semAvif.onerror = () => {
  FORMATO = "webp";
  $$("source").forEach(e => e.srcset = e.srcset.replace(/\.avif$/, ".webp"));
  $$("img").forEach(e => { if (/\.avif$/.test(e.getAttribute("src") || "")) e.src = e.getAttribute("src").replace(/\.avif$/, ".webp"); });
  agenda();
};
semAvif.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAD5bWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAWAAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGppcHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAAAQAAAAEAAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAIAAAAAF2lwbWEAAAAAAAAAAQABBAECgwQAAAAebWRhdAoGGAz/2wCAMgwfAAAAWAAAQAKaZwg=";

/* ---------- dados da casa ---------- */
$$("[data-c]").forEach(e => e.textContent = C[e.dataset.c]);
$$("[data-tel]").forEach(e => e.href = "tel:+" + C.whatsapp);
$$("[data-zap]").forEach(e => e.href = zap(`Olá, ${C.nome}! Quero tirar uma dúvida.`));
$$("[data-mapa]").forEach(e => e.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.mapa));
document.title = C.nome + " | Pizza e hambúrguer";
Object.entries(C.cores).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
$("#ano").textContent = new Date().getFullYear();
if (!C.siteModelo) $$(".modelo").forEach(e => e.remove());
function mostraHorario() {
  const hora = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "America/Fortaleza" }).format(new Date()) % 24;
  const aberto = C.abre < C.fecha ? hora >= C.abre && hora < C.fecha : hora >= C.abre || hora < C.fecha; // também vale para quem fecha depois da meia-noite
  $(".aberto").textContent = aberto ? "Aberto agora" : `Fechado agora. Abre às ${C.abre}h`;
}
mostraHorario();
document.addEventListener("visibilitychange", mostraHorario);

/* ---------- pedido: acontece no PedeFácil, nunca neste site ---------- */
const PEDIDO = /^https:\/\/\S+$/.test(C.pedefacil || "") ? C.pedefacil : "", dPedido = $("#d-pedido");
$$("[data-pedido]").forEach(e => {
  if (PEDIDO) { e.href = PEDIDO; return; }
  e.href = "#"; e.setAttribute("role", "button"); e.setAttribute("aria-haspopup", "dialog");
  e.onclick = ev => { ev.preventDefault(); dPedido.showModal ? dPedido.showModal() : dPedido.setAttribute("open", ""); };
  e.onkeydown = ev => { if (ev.key === " ") { ev.preventDefault(); e.click(); } };
});
if (PEDIDO) $$(".pendente").forEach(e => e.remove());
if (!PEDIDO || !C.pedidoTeste) $$(".teste").forEach(e => e.remove());
const fechaPedido = () => dPedido.close ? dPedido.close() : dPedido.removeAttribute("open"); // navegador antigo não tem janela nativa
$("[data-fecha]").onclick = fechaPedido;
dPedido.addEventListener("click", e => { if (e.target === dPedido) fechaPedido(); });

/* dados para o Google: só em site de cliente real, para não publicar endereço fictício */
if (!C.siteModelo) {
  const [cidade, uf] = C.cidade.split(","), s = document.createElement("script"), h = n => String(n % 24).padStart(2, "0") + ":00";
  s.type = "application/ld+json";
  s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Restaurant", name: C.nome, url: location.origin + "/", image: location.origin + "/img/compartilhar.jpg", telephone: "+" + C.whatsapp, servesCuisine: ["Pizza", "Hambúrguer"], menu: PEDIDO || undefined,
    address: { "@type": "PostalAddress", streetAddress: C.endereco, addressLocality: cidade.trim(), addressRegion: (uf || "").trim(), addressCountry: "BR" },
    openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: h(C.abre), closes: h(C.fecha) } });
  document.head.append(s);
}

$(".falas").innerHTML = C.depoimentos.map(d => `<blockquote>${esc(d.texto)}<footer>${esc(d.nome)}, ${esc(d.bairro)}</footer></blockquote>`).join("");

/* ---------- destaques ---------- */
const trilho = $(".trilho"), pontos = $(".pontos"), pausa = $(".pausa");
trilho.innerHTML = C.destaques.map(i => `<article class="prato"><img src="img/${i.foto}" alt="${esc(i.nome)}" loading="lazy" width="800" height="800"><h3>${esc(i.nome)}</h3><p>${esc(i.texto)}</p></article>`).join("");
pontos.innerHTML = C.destaques.map((i, n) => `<button aria-label="Ver ${esc(i.nome)}" data-n="${n}"></button>`).join("");
let atual = 0, parado = calmo, tocouEm = 0, naTela = false, proximo = 0;
const pratos = $$(".prato");
const marca = () => $$("button", pontos).forEach((b, k) => b.setAttribute("aria-current", k === atual));
const vai = n => { atual = n; trilho.scrollTo({ left: pratos[n].offsetLeft - pratos[0].offsetLeft, behavior: calmo ? "auto" : "smooth" }); marca(); };
const mexeu = () => { tocouEm = Date.now(); };
["pointerdown", "touchstart", "touchmove", "wheel", "focusin", "keydown"].forEach(ev => trilho.addEventListener(ev, mexeu, { passive: true }));
let sobre = false;
trilho.addEventListener("pointerenter", e => sobre = e.pointerType === "mouse"); trilho.addEventListener("pointerleave", () => sobre = false);
trilho.addEventListener("scroll", () => {
  const p = pratos[1].offsetLeft - pratos[0].offsetLeft, fim = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4;
  const n = fim ? pratos.length - 1 : Math.round(trilho.scrollLeft / p);
  if (Date.now() - tocouEm < 3000 && n !== atual) { atual = n; marca(); }
}, { passive: true });
pontos.onclick = e => { if (e.target.dataset.n) { mexeu(); vai(+e.target.dataset.n); } };
const botaoPausa = () => { pausa.textContent = parado ? "Continuar" : "Pausar"; pausa.setAttribute("aria-pressed", parado); };
pausa.onclick = () => { parado = !parado; proximo = Date.now() + 5000; botaoPausa(); };
new IntersectionObserver(([e]) => { naTela = e.isIntersecting; proximo = Date.now() + 5000; }, { threshold: .5 }).observe(trilho);
// anda a cada 5 s; depois de um toque, espera 15 s sem ninguém mexer
setInterval(() => {
  const agora = Date.now();
  if (parado || !naTela || sobre || document.hidden || $("dialog[open]") || agora - tocouEm < 15000) { proximo = Math.max(proximo, agora + 1000); return; }
  if (agora >= proximo) { proximo = agora + 5000; vai((atual + 1) % pratos.length); }
}, 250);
marca(); botaoPausa();

/* ---------- menu ---------- */
const menu = $("#menu"), bMenu = $(".b-menu");
const fechaMenu = () => { menu.classList.remove("on"); bMenu.setAttribute("aria-expanded", false); };
bMenu.onclick = () => bMenu.setAttribute("aria-expanded", menu.classList.toggle("on"));
menu.onclick = e => { if (e.target.closest("a")) fechaMenu(); };
addEventListener("keydown", e => { if (e.key === "Escape") fechaMenu(); });
document.addEventListener("click", e => { if (!e.target.closest("header")) fechaMenu(); });

/* ---------- filme controlado pela rolagem ---------- */
const CLIPE = 96, TOTAL = CLIPE * 2;
const nomeQ = n => `f/${n < CLIPE ? "p" : "h"}${String(n % CLIPE + 1).padStart(2, "0")}.${FORMATO}`;
const quadros = Array(TOTAL), pedidos = new Set();
const filme = $("#inicio"), tela = $("#quadro"), g = tela.getContext("2d");
const rede = navigator.connection || {}, fraca = rede.saveData || /2g/.test(rede.effectiveType || "");
const larga = matchMedia("(min-width:800px) and (orientation:landscape)");
let PASSO = 1; // de quantos em quantos quadros carregar: todos na tela larga, metade no celular, poucos em rede fraca
function pede(n) {
  if (n < 0 || n >= TOTAL || pedidos.has(n)) return;
  pedidos.add(n);
  const im = new Image(); im.decoding = "async"; im.src = nomeQ(n);
  im.decode().then(() => { quadros[n] = im; agenda(); }).catch(() => pedidos.delete(n));
}
function perto(n) { // o quadro carregado mais próximo, sem trocar de clipe
  const a = n < CLIPE ? 0 : CLIPE, b = a + CLIPE - 1;
  for (let d = 0; d < CLIPE; d++) { if (n - d >= a && quadros[n - d]) return n - d; if (n + d <= b && quadros[n + d]) return n + d; }
  return -1;
}
// celular: pizza e depois hambúrguer. Tela larga: os dois lado a lado, ao mesmo tempo.
const INI = 28, QPS = 9.6; // a entrada toca até o quadro 28 (2,92 s do vídeo) e a rolagem continua dali
const ROTA = { um: [[0, 28], [.1, 30], [.3, 52], [.5, 95], [.96, 191]], dois: [[0, 28], [.1, 30], [.96, 95]] };
const onde = (r, p) => { for (let i = 1; i < r.length; i++) if (p <= r[i][0]) { const [a, x] = r[i - 1], [b, z] = r[i]; return x + (z - x) * (p - a) / (b - a); } return r[r.length - 1][1]; };
let duplo = false;
const lado = document.createElement("canvas"), gl = lado.getContext("2d");
const cenas = $$(".cena").map(e => ({ e, de: 0, ate: 0 }));
function mede() {
  duplo = larga.matches; PASSO = fraca ? 12 : duplo ? 1 : 2;
  const r = Math.min(devicePixelRatio || 1, duplo ? 1.5 : 2);
  tela.width = tela.clientWidth * r; tela.height = tela.clientHeight * r; g.imageSmoothingQuality = "high";
  lado.width = Math.ceil(tela.width * .56); lado.height = tela.height; gl.imageSmoothingQuality = "high";
  brasa.width = brasa.clientWidth; brasa.height = brasa.clientHeight;
  cenas.forEach(c => { const d = c.e.dataset; [c.de, c.ate] = duplo && d.pc ? d.pc.split(",").map(Number) : [+d.de, +d.ate]; });
  agenda();
}
function cobre(c, im, w, h, foco, alfa) {
  const iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight, e = Math.max(w / iw, h / ih);
  c.globalAlpha = alfa; c.drawImage(im, (w - iw * e) / 2, (h - ih * e) * foco, iw * e, ih * e); c.globalAlpha = 1;
}
function camada(c, pos, w, foco, video) {
  if (video) { cobre(c, video, w, tela.height, foco, 1); return true; }
  const n = Math.floor(pos / PASSO) * PASSO, a = perto(n), v = n + PASSO;
  const f = Math.max(0, Math.min(1, ((pos - n) / PASSO - .3) / .4)); // troca curta entre quadros, sem imagem dupla
  if (a < 0) return false;
  cobre(c, quadros[a], w, tela.height, foco, 1);
  if (a === n && f > .02 && v !== CLIPE && quadros[v]) cobre(c, quadros[v], w, tela.height, foco, f);
  return true;
}
function projeta(pos, p, vivo) {
  if (!duplo) return camada(g, pos, tela.width, .5, vivo && videos[0]);
  const foco = .3 + .25 * p;
  const a = camada(g, pos, lado.width, foco, vivo && videos[0]);
  gl.globalCompositeOperation = "source-over"; gl.clearRect(0, 0, lado.width, lado.height);
  if (camada(gl, pos + CLIPE, lado.width, foco, vivo && videos[1])) { // funde o hambúrguer na pizza, sem emenda
    const m = gl.createLinearGradient(0, 0, lado.width * .214, 0); m.addColorStop(0, "#0000"); m.addColorStop(1, "#000");
    gl.globalCompositeOperation = "destination-in"; gl.fillStyle = m; gl.fillRect(0, 0, lado.width, lado.height);
    g.drawImage(lado, tela.width - lado.width, 0);
  }
  return a;
}

/* ---------- entrada: o forno acende ---------- */
let videos = [], fase = calmo ? "fim" : "espera", ini = calmo ? INI : 0, antes = 0, rapido = false;
const encerra = () => { fase = "fim"; ini = INI; videos.forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); }); videos = []; };
function acende() { if (fase !== "espera") return; fase = "toca"; antes = 0; videos.forEach(v => v.play().catch(() => {})); agenda(); }
function preparaEntrada() {
  if (calmo) return;
  if (location.hash.length > 1 || scrollY > 10) { encerra(); return; }
  if (!fraca && rede.effectiveType !== "3g") {
    videos = (duplo ? ["p", "h"] : ["p"]).map(n => { const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.className = "fonte"; v.tabIndex = -1; v.setAttribute("aria-hidden", "true"); v.src = "f/entrada-" + n + ".mp4"; tela.after(v); return v; });
    let faltam = videos.length; videos.forEach(v => v.addEventListener("canplaythrough", () => { if (!--faltam) acende(); }, { once: true }));
  }
  setTimeout(acende, videos.length ? 1800 : 200); // vídeo demorou ou não abre: a entrada segue com os quadros
}
function avanca(p) { // devolve true enquanto a imagem vem do vídeo
  if (fase !== "toca") return false;
  const agora = performance.now(), dt = antes ? Math.min(.1, (agora - antes) / 1000) : 0; antes = agora;
  if (p > .004) rapido = true;
  const vivo = !rapido && videos.length === (duplo ? 2 : 1) && videos.every(v => v.readyState >= 2 && !v.paused && !v.ended);
  ini = Math.min(INI, vivo ? Math.max(ini, videos[0].currentTime * QPS) : ini + dt * QPS * (rapido ? 6 : 1));
  if (ini >= INI) { encerra(); return false; }
  agenda(); return vivo;
}

/* faíscas que sobem na primeira tela; param quando a pessoa rola */
const brasa = $("#faiscas"), gb = brasa.getContext("2d");
let fagulhas = [], voando = false, ultimo = 0, podeVoar = false;
function solta(n) {
  const W = brasa.width, H = brasa.height;
  while (n--) fagulhas.push({ x: Math.random() * W, y: H * (.55 + Math.random() * .5), vx: (Math.random() - .5) * 50, vy: -60 - Math.random() * 190, r: .8 + Math.random() * 1.8, v: 0, d: 1.6 + Math.random() * 2.6, f: Math.random() * 6 });
}
function voa(t) {
  const dt = Math.min(.05, (t - ultimo) / 1000 || 0); ultimo = t;
  gb.clearRect(0, 0, brasa.width, brasa.height);
  if (podeVoar && Math.random() < dt * (duplo ? 20 : 11)) solta(1);
  gb.globalCompositeOperation = "lighter"; gb.lineCap = "round";
  fagulhas = fagulhas.filter(s => (s.v += dt) < s.d);
  fagulhas.forEach(s => {
    const vx = s.vx + Math.sin(s.v * 3 + s.f) * 34; s.x += vx * dt; s.y += s.vy * dt;
    const k = 1 - s.v / s.d; gb.globalAlpha = Math.min(1, k * 1.6); gb.lineWidth = s.r * (.6 + k); gb.strokeStyle = k > .6 ? "#ffd27a" : k > .3 ? "#ff8a2b" : "#e0431a";
    gb.beginPath(); gb.moveTo(s.x, s.y); gb.lineTo(s.x - vx * .035, s.y - s.vy * .035); gb.stroke();
  });
  gb.globalAlpha = 1;
  if ((podeVoar || fagulhas.length) && !document.hidden) requestAnimationFrame(voa); else { voando = false; gb.clearRect(0, 0, brasa.width, brasa.height); }
}
function faiscas(p, y) {
  podeVoar = !calmo && filme.classList.contains("acesa") && p < .12 && y < filme.offsetHeight;
  if (podeVoar && !voando && !document.hidden) { voando = true; ultimo = performance.now(); requestAnimationFrame(voa); }
}
document.addEventListener("visibilitychange", agenda);

if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const m = $(".mover"); m.hidden = false; m.textContent = calmo ? "Ativar movimento" : "Parar movimento";
  m.onclick = () => { try { localStorage.setItem("movimento", calmo ? "1" : "0"); } catch (e) {} location.reload(); };
}
const lugares = $$(".lugar"), topo = $("#topo"), doca = $("#doca"), chamada = $(".final");
let marcado = false;
function agenda() { if (!marcado) { marcado = true; requestAnimationFrame(passo); } }
function passo() {
  marcado = false;
  const H = innerHeight, y = scrollY, fimF = filme.offsetHeight - H, p = Math.max(0, Math.min(1, y / fimF));
  topo.classList.toggle("rolou", y > fimF - 10); doca.classList.toggle("on", y > H * .5 && (innerWidth >= 800 || y + H * .6 < chamada.offsetTop || y + H * .4 > chamada.offsetTop + chamada.offsetHeight)); // no celular a barra sai na chamada final, que já tem o botão
  faiscas(p, y);
  if (y > filme.offsetHeight) { if (fase !== "fim") encerra(); }
  else {
    const vivo = avanca(p), pos = Math.max(0, onde(duplo ? ROTA.dois : ROTA.um, p) - INI + ini), n = Math.floor(pos), ultimoQ = duplo ? CLIPE : TOTAL;
    for (let d = 0; d <= 24; d += 1) {
      const v = n + d, w = n - d;
      if (v < ultimoQ && v % PASSO === 0) { pede(v); if (duplo) pede(v + CLIPE); }
      if (d < 9 && w >= 0 && w % PASSO === 0) { pede(w); if (duplo) pede(w + CLIPE); }
    }
    if (projeta(pos, p, vivo) && !filme.classList.contains("acesa")) { filme.classList.add("acesa"); if (!calmo) { solta(duplo ? 70 : 40); faiscas(p, y); } }
    filme.style.setProperty("--capa", Math.max(0, 1 - Math.max(0, p - .06) / .06).toFixed(2));
    cenas.forEach(({ e, de, ate }) => {
      const o = Math.max(0, Math.min(1, de ? (p - de) / .03 : 1, (ate + .03 - p) / .03));
      e.style.opacity = o; e.style.visibility = o > .02 ? "visible" : "hidden"; e.inert = o < .5;
    });
  }
  if (!calmo) lugares.forEach((l, k) => {
    const v = (l.parentNode.offsetTop + k * H - y) / H; // 1 = entrando, 0 = na tela
    if (v > 1.2 || v < -1.2) return;
    const q = Math.max(0, Math.min(1, v));
    l.style.setProperty("--z", (1 + q * .22).toFixed(3)); l.style.setProperty("--o", Math.max(0, 1 - q * 2.2).toFixed(2)); l.style.setProperty("--y", (q * 60).toFixed(0) + "px");
  });
}
addEventListener("scroll", agenda, { passive: true });
addEventListener("resize", mede);
mede(); pede(0); if (duplo) pede(CLIPE); preparaEntrada();
// depois que a página abriu, busca um quadro a cada 16 para a rolagem rápida já ter imagem
addEventListener("load", () => setTimeout(() => { if (scrollY <= filme.offsetHeight) for (let n = 0; n < TOTAL; n += fraca ? 48 : 16) pede(n); }, 300));

/* depois de tudo pronto: quadros parados atrás do trilho do filme e fotos grandes já na memória */
addEventListener("load", () => { if (!fraca) setTimeout(() => {
  const r = document.createElement("div"); r.className = "rolo"; r.setAttribute("aria-hidden", "true");
  r.innerHTML = (duplo ? ["p53", "h25", "p95", "h95"] : ["p53", "p95", "h95"]).map(q => `<img src="f/${q}.${FORMATO}" alt="">`).join("");
  filme.prepend(r); $$(".lugar img, .final img").forEach(e => e.loading = "eager");
}, 3500); });

/* ---------- âncoras no link direto ---------- */
const ancora = () => { const a = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (a) a.scrollIntoView({ behavior: "instant" }); };
addEventListener("load", ancora); if (document.readyState === "complete") ancora();
})();
