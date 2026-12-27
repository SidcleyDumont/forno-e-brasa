(() => {
const C = window.CASA, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const real = v => "R$ " + v.toFixed(2).replace(".", ",");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const calmo = document.documentElement.classList.contains("calmo");
const zap = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;

/* ---------- dados da casa ---------- */
$$("[data-c]").forEach(e => e.textContent = C[e.dataset.c]);
$$("[data-tel]").forEach(e => e.href = "tel:+" + C.whatsapp);
$$("[data-zap]").forEach(e => e.href = zap(`Olá, ${C.nome}! Quero fazer um pedido.`));
$$("[data-mapa]").forEach(e => e.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.mapa));
document.title = C.nome + " | Pizza e hambúrguer";
Object.entries(C.cores).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
$("#ano").textContent = new Date().getFullYear();
if (!C.siteModelo) $$(".modelo").forEach(e => e.remove());
function mostraHorario() {
  const hora = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "America/Fortaleza" }).format(new Date()) % 24;
  const aberto = C.abre < C.fecha ? hora >= C.abre && hora < C.fecha : hora >= C.abre || hora < C.fecha; // também vale para quem fecha depois da meia-noite
  $(".aberto").textContent = aberto ? "Aberto agora" : `Fechado agora. Abre às ${C.abre}h`;
  $("#c-fechado").textContent = aberto ? "" : `A casa está fechada agora. Você pode enviar o pedido, e ele será confirmado a partir das ${C.abre}h.`;
}
mostraHorario();
document.addEventListener("visibilitychange", mostraHorario);

/* dados para o Google: só em site de cliente real, para não publicar endereço fictício */
if (!C.siteModelo) {
  const [cidade, uf] = C.cidade.split(","), s = document.createElement("script"), h = n => String(n % 24).padStart(2, "0") + ":00";
  s.type = "application/ld+json";
  s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Restaurant", name: C.nome, url: location.origin + "/", image: location.origin + "/img/compartilhar.jpg", telephone: "+" + C.whatsapp, servesCuisine: ["Pizza", "Hambúrguer"], menu: location.origin + "/#cardapio",
    address: { "@type": "PostalAddress", streetAddress: C.endereco, addressLocality: cidade.trim(), addressRegion: (uf || "").trim(), addressCountry: "BR" },
    openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: h(C.abre), closes: h(C.fecha) } });
  document.head.append(s);
}

/* ---------- cardápio ---------- */
const itens = {};
C.cardapio.forEach(g => g.itens.forEach(i => itens[i.id] = i));
const menor = i => i.tamanhos ? Math.min(...i.tamanhos.map(t => t[1])) : i.preco;
const preco = i => `<span class="preco">${i.tamanhos ? "<small>a partir de</small>" : ""}${real(menor(i))}</span>`;
const foto = i => `<img src="img/${i.foto}" alt="${esc(i.nome)}" loading="lazy" width="800" height="800">`;
const botao = i => `<button class="bt bt-brasa add" data-add="${i.id}" aria-label="Adicionar ${esc(i.nome)}">Adicionar</button>`;
const abas = $(".abas"), paineis = $("#paineis");
abas.innerHTML = C.cardapio.map((g, n) => `<button role="tab" id="aba${n}" aria-controls="p${n}">${g.aba}</button>`).join("");
paineis.innerHTML = C.cardapio.map((g, n) => `<div class="painel" role="tabpanel" id="p${n}" aria-labelledby="aba${n}">` +
  g.itens.map(i => `<article class="item"><h3>${esc(i.nome)}</h3>${foto(i)}<p>${esc(i.texto)}</p><div class="linha">${preco(i)}${botao(i)}</div></article>`).join("") + "</div>").join("");
function aba(n, sobe) {
  $$("button", abas).forEach((b, k) => { b.setAttribute("aria-selected", k === n); b.tabIndex = k === n ? 0 : -1; });
  $$(".painel").forEach((p, k) => p.hidden = k !== n);
  if (sobe) {
    const b = $("#aba" + n); abas.scrollTo({ left: b.offsetLeft - 40, behavior: "smooth" });
    const y = paineis.getBoundingClientRect().top + scrollY - 60 - abas.offsetHeight;
    if (scrollY > y) scrollTo({ top: y, behavior: "instant" });
  }
}
abas.onclick = e => { const n = $$("button", abas).indexOf(e.target); if (n >= 0) aba(n, true); };
abas.onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  const bs = $$("button", abas), n = (bs.indexOf(document.activeElement) + d + bs.length) % bs.length;
  aba(n, true); bs[n].focus({ preventScroll: true });
};
aba(0);

$(".falas").innerHTML = C.depoimentos.map(d => `<blockquote>${esc(d.texto)}<footer>${esc(d.nome)}, ${esc(d.bairro)}</footer></blockquote>`).join("");

/* ---------- destaques ---------- */
const trilho = $(".trilho"), pontos = $(".pontos"), pausa = $(".pausa");
trilho.innerHTML = C.destaques.map(id => { const i = itens[id]; return `<article class="prato">${foto(i)}<h3>${esc(i.nome)}</h3><p>${esc(i.texto)}</p><div class="linha">${preco(i)}${botao(i)}</div></article>`; }).join("");
pontos.innerHTML = C.destaques.map((id, n) => `<button aria-label="Ver ${esc(itens[id].nome)}" data-n="${n}"></button>`).join("");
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

/* ---------- carrinho ---------- */
const CHAVE = "carrinho-" + C.whatsapp;
let carr = [];
// pedido guardado: descarta o que não existe mais no cardápio
const valida = l => { const i = l && itens[l.id]; return i && Number.isInteger(l.q) && l.q > 0 && l.q <= 50 && (i.tamanhos ? i.tamanhos.some(t => t[0] === l.tam) : !l.tam); };
try { carr = (JSON.parse(localStorage.getItem(CHAVE)) || []).filter(valida).map(l => ({ id: l.id, tam: l.tam || "", obs: String(l.obs || "").slice(0, 120), q: l.q })); } catch (e) {}
const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(carr)); } catch (e) {} };
const valor = l => { const i = itens[l.id]; return i.tamanhos ? (i.tamanhos.find(t => t[0] === l.tam) || i.tamanhos[0])[1] : i.preco; };
const nomeLinha = l => itens[l.id].nome + (l.tam ? " " + l.tam : "");
const dCarr = $("#d-carr"), form = $("#c-form"), enviar = $("#c-enviar");
const campo = n => form.elements[n];
const soma = () => { const sub = carr.reduce((s, l) => s + valor(l) * l.q, 0), taxa = campo("modo").value === "entrega" ? C.taxaEntrega : 0; return { sub, taxa, total: sub + taxa }; };
function mensagem() {
  const s = soma(), ent = campo("modo").value === "entrega";
  return [`Olá, ${C.nome}! Quero fazer um pedido:`,
    ...carr.map(l => `${l.q}x ${nomeLinha(l)}${l.obs ? ", " + l.obs : ""}, ${real(valor(l) * l.q)}`),
    `Subtotal: ${real(s.sub)}`, ...(ent ? [`Taxa de entrega: ${real(s.taxa)}`] : []), `Total: ${real(s.total)}`,
    `Nome: ${campo("nome").value.trim()}`, ent ? `Endereço: ${campo("endereco").value.trim()}` : "Retirar no balcão",
    `Pagamento: ${campo("pag").value}`].join("\n");
}
function pinta() {
  const n = carr.reduce((s, l) => s + l.q, 0), s = soma();
  $(".qtd").hidden = $(".tot").hidden = !n; $(".qtd").textContent = n; $(".tot").textContent = real(s.sub);
  $(".b-carrinho").setAttribute("aria-label", n ? `Abrir carrinho, ${n} ${n > 1 ? "itens" : "item"}, ${real(s.sub)}` : "Abrir carrinho");
  $(".d-card").hidden = !!n; $(".d-carr").hidden = !n;
  $(".d-carr span").textContent = `Ver carrinho (${n})`; $(".d-carr b").textContent = real(s.sub);
  $("#c-vazio").hidden = !!n; form.hidden = !n;
  $("#c-itens").innerHTML = carr.map((l, k) => `<li><strong>${esc(nomeLinha(l))}</strong><b>${real(valor(l) * l.q)}</b>${l.q > 1 ? `<em>${real(valor(l))} cada</em>` : ""}${l.obs ? `<em>${esc(l.obs)}</em>` : ""}<div class="linha"><div class="passo"><button type="button" data-k="${k}" data-d="-1" aria-label="Diminuir ${esc(nomeLinha(l))}">−</button><output>${l.q}</output><button type="button" data-k="${k}" data-d="1" aria-label="Aumentar ${esc(nomeLinha(l))}">+</button></div><button type="button" class="tirar" data-k="${k}" data-d="0" aria-label="Remover ${esc(nomeLinha(l))}">Remover</button></div></li>`).join("");
  const ent = campo("modo").value === "entrega"; $("#l-end").hidden = !ent;
  $("#c-soma").innerHTML = `<div><dt>Subtotal</dt><dd>${real(s.sub)}</dd></div>${ent ? `<div><dt>Taxa de entrega</dt><dd>${real(s.taxa)}</dd></div>` : ""}<div class="total"><dt>Total</dt><dd>${real(s.total)}</dd></div>`;
  enviar.href = zap(mensagem());
}
$("#c-itens").onclick = e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  const k = +b.dataset.k, d = +b.dataset.d;
  if (!d || carr[k].q + d < 1) carr.splice(k, 1); else carr[k].q = Math.min(50, carr[k].q + d);
  guarda(); pinta();
  const volta = d && carr[k] ? $(`[data-k="${k}"][data-d="${d}"]`) : $("#d-carr [data-fecha]"); volta && volta.focus({ preventScroll: true });
};
const erro = (n, id, t) => { $(id).textContent = t; campo(n).setAttribute("aria-invalid", !!t); };
form.oninput = e => { if (e.target.name === "nome") erro("nome", "#e-nome", ""); if (e.target.name === "endereco") erro("endereco", "#e-end", ""); if (e.target.type === "radio") pinta(); else enviar.href = zap(mensagem()); };
form.onsubmit = e => { e.preventDefault(); enviar.click(); };
enviar.onclick = e => {
  const semNome = !campo("nome").value.trim(), semEnd = campo("modo").value === "entrega" && !campo("endereco").value.trim();
  erro("nome", "#e-nome", semNome ? "Escreva seu nome." : ""); erro("endereco", "#e-end", semEnd ? "Escreva o endereço ou escolha retirar no balcão." : "");
  if (semNome || semEnd) { e.preventDefault(); campo(semNome ? "nome" : "endereco").focus(); return; }
  enviar.href = zap(mensagem());
};
$$("[data-abre-carrinho]").forEach(b => b.onclick = () => { fechaMenu(); mostraHorario(); pinta(); dCarr.showModal(); dCarr.scrollTop = 0; });
$("[data-fecha]").onclick = () => dCarr.close();
$("#c-ir").onclick = () => { dCarr.close(); $("#cardapio").scrollIntoView(); };

/* ---------- escolher o item ---------- */
const dItem = $("#d-item"); let sel = null, q = 1;
const tamSel = () => { const r = $("#i-tam input:checked"); return r ? r.value : ""; };
const atualizaItem = () => { $("#i-qtd").textContent = q; $("#i-ok").textContent = "Adicionar " + real(valor({ id: sel.id, tam: tamSel() }) * q); };
document.addEventListener("click", e => {
  const b = e.target.closest("[data-add]"); if (!b) return;
  sel = itens[b.dataset.add]; q = 1;
  $("#i-foto").src = "img/" + sel.foto; $("#i-nome").textContent = sel.nome; $("#i-texto").textContent = sel.texto; $("#i-obs").value = "";
  $("#i-tam").hidden = !sel.tamanhos;
  $("#i-tam div").innerHTML = (sel.tamanhos || []).map((t, k) => `<label><input type="radio" name="tam" value="${t[0]}" ${k ? "" : "checked"}><span>${t[0][0].toUpperCase() + t[0].slice(1)}<b>${real(t[1])}</b></span></label>`).join("");
  atualizaItem(); dItem.showModal(); dItem.scrollTop = 0;
});
$("#i-tam").onchange = atualizaItem;
$$("[data-q]").forEach(b => b.onclick = () => { q = Math.max(1, Math.min(50, q + +b.dataset.q)); atualizaItem(); });
let some;
const adiciona = () => {
  const l = { id: sel.id, tam: sel.tamanhos ? tamSel() : "", obs: $("#i-obs").value.trim(), q };
  const igual = carr.find(x => x.id === l.id && x.tam === l.tam && x.obs === l.obs);
  igual ? igual.q = Math.min(50, igual.q + q) : carr.push(l);
  guarda(); pinta(); dItem.close();
  const a = $("#aviso-add"); a.textContent = `${nomeLinha(l)} no carrinho`; a.classList.add("on"); $(".d-carr span").textContent = "Adicionado ✓"; clearTimeout(some); some = setTimeout(() => { a.classList.remove("on"); pinta(); }, 1800);
};
$("#i-ok").onclick = adiciona;
$("#i-obs").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); adiciona(); } };
[dItem, dCarr].forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
pinta();

/* ---------- menu ---------- */
const menu = $("#menu"), bMenu = $(".b-menu");
const fechaMenu = () => { menu.classList.remove("on"); bMenu.setAttribute("aria-expanded", false); };
bMenu.onclick = () => bMenu.setAttribute("aria-expanded", menu.classList.toggle("on"));
menu.onclick = e => { if (e.target.closest("a")) fechaMenu(); };
addEventListener("keydown", e => { if (e.key === "Escape") fechaMenu(); });
document.addEventListener("click", e => { if (!e.target.closest("header")) fechaMenu(); });

/* ---------- filme controlado pela rolagem ---------- */
const CLIPE = 96, TOTAL = CLIPE * 2;
const nomeQ = n => `f/${n < CLIPE ? "p" : "h"}${String(n % CLIPE + 1).padStart(2, "0")}.avif`;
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
const lugares = $$(".lugar"), topo = $("#topo"), doca = $("#doca");
let marcado = false;
function agenda() { if (!marcado) { marcado = true; requestAnimationFrame(passo); } }
function passo() {
  marcado = false;
  const H = innerHeight, y = scrollY, fimF = filme.offsetHeight - H, p = Math.max(0, Math.min(1, y / fimF));
  topo.classList.toggle("rolou", y > fimF - 10); doca.classList.toggle("on", y > H * .5);
  faiscas(p, y);
  if (y > filme.offsetHeight) { if (fase !== "fim") encerra(); }
  else {
    const vivo = avanca(p), pos = Math.max(0, onde(duplo ? ROTA.dois : ROTA.um, p) - INI + ini), n = Math.floor(pos), fim = duplo ? CLIPE : TOTAL;
    for (let d = 0; d <= 24; d += 1) {
      const v = n + d, w = n - d;
      if (v < fim && v % PASSO === 0) { pede(v); if (duplo) pede(v + CLIPE); }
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

/* ---------- âncoras no link direto ---------- */
const ancora = () => { const a = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (a) a.scrollIntoView({ behavior: "instant" }); };
addEventListener("load", ancora); if (document.readyState === "complete") ancora();
})();
