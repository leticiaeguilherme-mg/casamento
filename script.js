/* ==========================================================
   Letícia & Guilherme · Site do casamento
   ========================================================== */
document.documentElement.classList.add("js");

/* ---------- CONFIGURAÇÃO: edite aqui ---------- */
const CONFIG = {
  weddingDate: "2027-06-19T15:00:00-03:00",
  // Endereço que recebe as confirmações (Google Apps Script, Formspree...).
  // Enquanto estiver vazio, o formulário avisa que a confirmação abre em breve.
  rsvpEndpoint: "",
  // E-mails que recebem cada confirmação de presença (via FormSubmit).
  // O primeiro e-mail recebe, na 1ª confirmação, um pedido de ativação: é só clicar em "Activate".
  rsvpEmails: ["lele.camps@gmail.com", "Maykonmoura001@myyahoo.com"],
  // Link de uma lista externa (opcional). Vazio = não aparece.
  giftsUrl: "",
  // ---------- LISTA DE PRESENTES ----------
  // Pix: o site gera o QR Code e o "copia e cola" com o valor exato de cada
  // presente. O dinheiro cai direto na conta da chave, sem taxa.
  // Preencha os três campos (nome e cidade sem acento, como no banco).
  pix: { chave: "", nome: "", cidade: "" },
  // Cartão e Pix pelo Asaas: o link de cada presente vai em "url".
  // Sem chave Pix acima, o botão Presentear abre direto o link do Asaas.
  // cartaoLivre = link do Asaas com valor em aberto (para "Outro valor").
  cartaoLivre: "",
  gifts: [
    { nome: "Flores para alegrar a nossa casa", valor: 179, url: "https://www.asaas.com/000/c/ed0txe7jrgwkgfrt", foto: "assets/presentes/flores.jpg" },
    { nome: "Suplementos para os treinos dos noivos", valor: 239, url: "https://www.asaas.com/000/c/x1kual4atruyly86", foto: "assets/presentes/suplementos.jpg" },
    { nome: "Cafés especiais para a noiva acordar feliz", valor: 310, url: "https://www.asaas.com/000/c/kvt9205c7nl1p7yl", foto: "assets/presentes/cafe.jpg" },
    { nome: "Par de óculos para a noiva fazer a sua primeira maratona aquática", valor: 888, url: "https://www.asaas.com/000/c/ajqavlkdpkuynfp3", foto: "assets/presentes/oculos.jpg" },
    { nome: "Inscrição para o noivo fazer o seu primeiro Ironman full", valor: 4110, url: "https://www.asaas.com/000/c/j6tffznjhloo1guj", foto: "assets/presentes/ironman.jpg" },
    { nome: "Jantar romântico à luz de velas", valor: 649, url: "https://www.asaas.com/000/c/dq8pi9lxp851mb6i", foto: "assets/presentes/jantar.jpg" },
    { nome: "Uma garrafa de vinho para abrir com 1 ano de casados", valor: 1500, url: "https://www.asaas.com/000/c/mlcjoxdymzzxr1vq", foto: "assets/presentes/vinho.jpg" },
    { nome: "Um par de tênis para o noivo correr mais rápido", valor: 759, url: "https://www.asaas.com/000/c/evazgxzf89fh87bd", foto: "assets/presentes/tenis.jpg" },
    { nome: "Recovery pós-prova para os noivos", valor: 575, url: "https://www.asaas.com/000/c/k1tuv8avnezj4evq", foto: "assets/presentes/recovery.jpg" },
    { nome: "Um mês de assessoria para a noiva voltar a treinar", valor: 480, url: "https://www.asaas.com/000/c/f87dre8h0r8qvpht", foto: "assets/presentes/assessoria.jpg" },
    { nome: "Nosso primeiro jantar de aniversário de casamento", valor: 1125, url: "https://www.asaas.com/000/c/8mb1t734pl2fj2bl", foto: "assets/presentes/aniversario.jpg" },
    { nome: "Uma camisa nova do Palmeiras para o noivo", valor: 395, url: "https://www.asaas.com/000/c/91hbnzpzdu8d50yi", foto: "assets/presentes/palmeiras.jpg" },
    { nome: "Um passeio surpresa na lua de mel", valor: 2250, url: "https://www.asaas.com/000/c/zimx3est8nigtnvy", foto: "assets/presentes/luademel.jpg" },
    { nome: "Uma escapada romântica no primeiro ano de casamento", valor: 3499, url: "https://www.asaas.com/000/c/o0g1p7wwawf8gzli", foto: "assets/presentes/escapada.jpg" },
    { nome: "Um empurrãozinho para o noivo comprar uma bicicleta nova", valor: 10000, url: "https://www.asaas.com/000/c/mhgas93m94yk0g5g", foto: "assets/presentes/bicicleta.jpg" }
  ]
};

const VIEWS = ["inicio", "historia", "manual", "guia", "presenca"];
const TITLES = { historia: "Nossa história", manual: "Manual", guia: "Guia de viagem", presenca: "Confirmar presença" };
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Revelar ao rolar ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    io.unobserve(e.target);
  });
}, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });

// Traços que se desenham: usa o comprimento real de cada linha
function prepDraw(scope) {
  $$(".week [pathLength]", scope).forEach((el) => {
    const len = el.getTotalLength();
    if (!len) return;
    el.removeAttribute("pathLength");
    el.style.strokeDasharray = len;
    el.style.strokeDashoffset = len;
    el.classList.add("dl");
  });
}

function watchReveals(scope) {
  prepDraw(scope);
  $$(".rv", scope).forEach((el) => {
    if (el.classList.contains("is-in")) return;
    if (reduceMotion) { el.classList.add("is-in"); return; }
    io.observe(el);
  });
}

/* ---------- Páginas ---------- */
let current = null;
let busy = false;
let introPlayed = false;

function viewFromHash() {
  const h = location.hash.replace("#", "");
  if (h === "lista") return "presenca";
  if (h === "beleza") return "guia";
  return VIEWS.includes(h) ? h : "inicio";
}

function showView(name) {
  $$(".view").forEach((v) => {
    v.hidden = v.dataset.view !== name;
    v.classList.remove("is-entering", "is-leaving");
  });
  const view = $(`#view-${name}`);
  window.scrollTo(0, 0);
  void view.offsetWidth;
  view.classList.add("is-entering");
  $$(".nav__links a").forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + name));
  document.title = name === "inicio" ? "Letícia & Guilherme" : `${TITLES[name]} · Letícia & Guilherme`;
  current = name;
  document.body.dataset.view = name;
  watchReveals(view);
  requestAnimationFrame(() => $$(".seg", view).forEach(placePill));
  if (name === "inicio") hero.start(!introPlayed);
  else hero.stop();
  updateNav();
}

function go(name) {
  if (name === current || busy) return;
  closeMenu();
  if (reduceMotion || !current) { showView(name); return; }
  busy = true;
  const leaving = $(`#view-${current}`);
  leaving.classList.add("is-leaving");
  setTimeout(() => { showView(name); busy = false; }, 340);
}

window.addEventListener("hashchange", () => {
  const h = location.hash.replace("#", "");
  if (h === "lista") { goLista(); return; }
  if (h === "beleza") { goBeleza(); return; }
  if (VIEWS.includes(h) || h === "") go(viewFromHash());
});

function scrollLista() {
  const el = document.getElementById("lista-presentes");
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: "smooth" });
}
function goLista() {
  const wait = current === "presenca" ? 0 : 450;
  if (current !== "presenca") go("presenca");
  else closeMenu();
  setTimeout(scrollLista, wait + 50);
}

function openBeleza() {
  const tab = document.getElementById("tab-btn-beleza");
  if (tab) { tab.click(); const seg = tab.closest(".seg"); if (seg) window.scrollTo({ top: seg.getBoundingClientRect().top + scrollY - 90, behavior: "smooth" }); }
}
function goBeleza() {
  const wait = current === "guia" ? 0 : 450;
  if (current !== "guia") go("guia");
  else closeMenu();
  setTimeout(openBeleza, wait + 80);
}

/* ---------- Navegação ---------- */
const nav = $("#nav");
const toggle = $("#navToggle");
function updateNav() {
  const view = $(`#view-${current}`);
  const head = view && $(".hero, .page-head, .rsvp", view);
  const limit = head ? head.offsetHeight - 80 : 0;
  nav.classList.toggle("is-solid", window.scrollY > limit);
}
window.addEventListener("scroll", updateNav, { passive: true });
function closeMenu() {
  nav.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("is-locked");
}
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("is-locked", open);
});
$$(".nav__links a").forEach((a) => a.addEventListener("click", closeMenu));
$$("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  $("#" + a.dataset.scroll).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}));

/* ---------- Brasão que se desenha ----------
   Ordem: a moldura nasce do centro para as bordas, ganha cor,
   depois o G é escrito, depois o L, e as letras ganham cor. */
const crest = (function () {
  const box = $("#crest");
  const NS = "http://www.w3.org/2000/svg";
  let ready = false, failed = false, waiting = null, timer = 0;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function build(text) {
    const src = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
    const frame = src.querySelector(".fr").getAttribute("d");
    const lg = src.querySelector(".lg");
    const vb = src.getAttribute("viewBox");
    const [vx, vy, vw, vh] = vb.split(/\s+/).map(Number);
    const tf = lg.getAttribute("transform");
    const dG = src.querySelector(".g").getAttribute("d");
    const dL = src.querySelector(".l").getAttribute("d");

    const svg = el("svg", { viewBox: vb, "aria-hidden": "true" });
    el("path", { class: "fill fill--frame", d: frame, "fill-rule": "evenodd" }, svg);
    const fillLg = el("g", { class: "fill fill--lg", transform: tf }, svg);
    el("path", { d: dG }, fillLg); el("path", { d: dL }, fillLg);
    const strokes = el("g", { class: "stroke" }, svg);
    frame.split(/(?=M)/).filter(Boolean).forEach((d) => el("path", { d }, strokes));
    const lgStroke = el("g", { class: "lg", transform: tf }, strokes);
    const pG = el("path", { d: dG }, lgStroke);
    const pL = el("path", { d: dL }, lgStroke);
    box.appendChild(svg);

    const cx = vx + vw / 2, cy = vy + vh * 0.45, maxD = Math.hypot(vw / 2, vh / 2);
    $$(":scope > path", strokes).forEach((p) => {
      const len = p.getTotalLength(), b = p.getBBox();
      const dist = Math.hypot(b.x + b.width / 2 - cx, b.y + b.height / 2 - cy) / maxD;
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.style.setProperty("--delay", (dist * 1.2).toFixed(2) + "s");
      p.style.setProperty("--dur", (1 + Math.min(0.9, len / 3500)).toFixed(2) + "s");
    });
    [[pG, 2.6], [pL, 3.35]].forEach(([p, delay]) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.style.setProperty("--delay", delay + "s");
      p.style.setProperty("--dur", "1.2s");
    });
    box.classList.add("is-ready");
    ready = true;
    if (waiting) { const w = waiting; waiting = null; play(w.full, w.done); }
  }

  function fallback() {
    if (ready) return;
    failed = true; ready = true;
    box.classList.add("is-fallback");
    if (waiting) { const w = waiting; waiting = null; play(w.full, w.done); }
  }

  // full = desenho completo; done = chamado quando é hora de revelar o resto
  function play(full, done) {
    if (!ready) { waiting = { full, done }; return; }
    clearTimeout(timer);
    if (failed) { timer = setTimeout(done, full ? 1400 : 200); return; }
    box.classList.remove("is-drawing", "is-done");
    if (!full || reduceMotion) { box.classList.add("is-done"); done(); return; }
    void box.offsetWidth;
    box.classList.add("is-drawing");
    timer = setTimeout(done, 4500);
    setTimeout(() => box.classList.replace("is-drawing", "is-done"), 5900);
  }

  fetch("assets/brasao.svg").then((r) => (r.ok ? r.text() : Promise.reject())).then(build).catch(fallback);
  setTimeout(fallback, 3500);
  return { play, box };
})();

/* ---------- Contagem regressiva ---------- */
const dials = (function () {
  const target = new Date(CONFIG.weddingDate).getTime();
  const out = {};
  $$("[data-cd]").forEach((n) => (out[n.dataset.cd] = n));
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  let timer = 0;
  function tick() {
    let t = Math.max(0, target - Date.now());
    const d = Math.floor(t / 864e5); t -= d * 864e5;
    const h = Math.floor(t / 36e5); t -= h * 36e5;
    const m = Math.floor(t / 6e4); t -= m * 6e4;
    out.d.textContent = d; out.h.textContent = pad(h);
    out.m.textContent = pad(m); out.s.textContent = pad(Math.floor(t / 1e3));
  }
  tick();
  return {
    start() { if (!timer) timer = setInterval(tick, 1000); tick(); },
    stop() { clearInterval(timer); timer = 0; }
  };
})();

/* ---------- Abertura ---------- */
const hero = (function () {
  const el = $("#hero");
  function centerCrest() {
    const box = crest.box;
    box.classList.remove("is-intro");
    const r = box.getBoundingClientRect();
    const sc = Math.min(2.5, (window.innerHeight * 0.5) / r.height);
    const ty = window.innerHeight / 2 - (r.top + r.height / 2);
    const tx = window.innerWidth / 2 - (r.left + r.width / 2);
    box.style.setProperty("--tx", tx.toFixed(1) + "px");
    box.style.setProperty("--sc", sc.toFixed(3));
    box.style.setProperty("--ty", ty.toFixed(1) + "px");
    box.classList.add("is-intro");
  }
  return {
    start(full) {
      dials.start();
      if (!full || reduceMotion) {
        el.classList.add("is-revealed");
        nav.classList.remove("is-hidden");
        crest.play(false, () => {});
        document.documentElement.classList.remove("pre-intro");
        return;
      }
      introPlayed = true;
      el.classList.remove("is-revealed");
      nav.classList.add("is-hidden");
      centerCrest();
      document.documentElement.classList.remove("pre-intro");
      crest.play(true, () => {
        crest.box.classList.remove("is-intro");
        el.classList.add("is-revealed");
        setTimeout(() => nav.classList.remove("is-hidden"), 900);
      });
    },
    stop() { dials.stop(); }
  };
})();

/* ---------- Seletores (abas e guia) ---------- */
function placePill(seg) {
  const pill = $(".seg__pill", seg), on = $("button.is-on", seg);
  if (!pill || !on) return;
  pill.style.left = on.offsetLeft + "px";
  pill.style.width = on.offsetWidth + "px";
  pill.style.top = on.offsetTop + "px";
  pill.style.height = on.offsetHeight + "px";
}
window.addEventListener("resize", () => $$(".seg").forEach(placePill));
if (document.fonts) document.fonts.ready.then(() => $$(".seg").forEach(placePill));

$$(".seg").forEach((seg) => {
  const group = seg.dataset.group;
  $$(".tab", seg).forEach((tab) => tab.addEventListener("click", () => {
    $$(".tab", seg).forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", String(on));
    });
    $$(`.panel[data-group="${group}"]`).forEach((p) => {
      const on = p.id === tab.dataset.panel;
      p.hidden = !on;
      if (on) { watchReveals(p); checkPhotos(p); }
    });
    placePill(seg);
    const head = seg.closest(".page-head");
    if (head && window.scrollY > head.offsetHeight - 80) window.scrollTo({ top: head.offsetHeight - 70, behavior: reduceMotion ? "auto" : "smooth" });
    trip.refresh();
  }));
});

/* ---------- Fotos: sem o arquivo, entra a moldura com as serras ---------- */
function checkPhotos(scope) {
  $$(".ph img", scope).forEach((img) => {
    const fail = () => {
      const alt = img.dataset.fallback;
      if (alt && img.src !== alt) { img.src = alt; return; }
      img.parentElement.classList.add("is-empty");
    };
    if (img.dataset.watch) return;
    img.dataset.watch = "1";
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) fail();
  });
}
checkPhotos(document);

/* ---------- Guia: o carrinho na estrada ---------- */
const trip = (function () {
  const box = $("#trip");
  if (!box) return { refresh() {} };
  const road = $(".road", box), car = $("#car"), stops = $$("[data-stop]", box);
  // Sem o carrinho: as paradas acendem uma a uma, no mesmo ritmo
  const noCar = { style: {}, classList: { toggle() {} } };
  let pos = [], vertical = false, raf = 0, running = false, t0 = 0;
  const DRIVE = 1700, PAUSE = 1100, END = 2200;
  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function measure() {
    if (!box.offsetParent) return false;
    vertical = window.matchMedia("(max-width: 1040px)").matches;
    const r = road.getBoundingClientRect();
    pos = stops.map((s) => {
      const c = $(".cartouche", s).getBoundingClientRect();
      return vertical ? c.top + c.height / 2 - r.top : c.left + c.width / 2 - r.left;
    });
    if (vertical) road.style.height = box.querySelector(".route").offsetHeight + "px";
    road.style.setProperty("--a", pos[0] + "px");
    road.style.setProperty("--len", pos[pos.length - 1] - pos[0] + "px");
    return true;
  }
  function place(p) {
    if (!car) return;
    if (vertical) { car.style.top = p + "px"; car.style.left = ""; }
    else { car.style.left = p + "px"; car.style.top = ""; }
  }
  function here(i) { stops.forEach((s, k) => s.classList.toggle("is-here", k === i)); }

  // ciclo: dirige até cada parada, para um instante e recomeça
  const legs = () => pos.length - 1;
  const cycle = () => legs() * (DRIVE + PAUSE) + END;
  function frame(now) {
    if (!running) return;
    let e = (now - t0) % cycle();
    let i = 0;
    (car || noCar).classList.toggle("is-hidden", e > cycle() - 500 || e < 120);
    if (e < PAUSE) { place(pos[0]); here(0); }
    else {
      e -= PAUSE;
      for (i = 0; i < legs(); i++) {
        if (e < DRIVE) { place(pos[i] + (pos[i + 1] - pos[i]) * ease(e / DRIVE)); here(-1); break; }
        e -= DRIVE;
        if (e < PAUSE || i === legs() - 1) { place(pos[i + 1]); here(i + 1); if (e < PAUSE) break; }
        e -= PAUSE;
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running || !measure()) return;
    if (reduceMotion) { place(pos[pos.length - 1]); here(pos.length - 1); return; }
    running = true; t0 = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }
  const obs = new IntersectionObserver((en) => en.forEach((x) => (x.isIntersecting ? start() : stop())), { threshold: 0.3 });
  obs.observe(box);
  window.addEventListener("resize", () => { if (measure()) place(pos[0]); });
  if (document.fonts) document.fonts.ready.then(measure);
  return { refresh() { stop(); requestAnimationFrame(() => { const r = box.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) start(); }); } };
})();

/* ---------- Confirmação de presença ---------- */
(function rsvp() {
  const form = $("#rsvpForm");
  const msg = $("#formMsg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (!data.get("nome") || !data.get("sobrenome") || !data.get("vai")) {
      msg.textContent = "Preencha seu nome, sobrenome e se você vai.";
      return;
    }
    const emails = (CONFIG.rsvpEmails || []).filter(Boolean);
    if (!CONFIG.rsvpEndpoint && !emails.length) {
      msg.textContent = "A confirmação abre em breve. Volte aqui mais pertinho da data.";
      return;
    }
    msg.textContent = "Enviando sua confirmação...";
    const btn = form.querySelector("[type=submit]"); if (btn) btn.disabled = true;
    try {
      if (CONFIG.rsvpEndpoint) {
        await fetch(CONFIG.rsvpEndpoint, { method: "POST", body: data, mode: "no-cors" });
      } else {
        const body = {
          Nome: data.get("nome") + " " + data.get("sobrenome"),
          "Vai?": data.get("vai") === "sim" ? "Sim, com certeza" : "Infelizmente não",
          Pessoas: data.get("pessoas") || "1",
          Hospedagem: data.get("hospedagem") || "-",
          Recado: data.get("recado") || "-",
          _subject: "RSVP: " + data.get("nome") + " " + data.get("sobrenome") + (data.get("vai") === "sim" ? " vai!" : " não vai"),
          _template: "table",
          _captcha: "false"
        };
        if (emails.length > 1) body._cc = emails.slice(1).join(",");
        // O servidor do FormSubmit pode demorar bastante para responder.
        // O envio segue em segundo plano (keepalive, mesmo se a pessoa fechar a página);
        // só mostramos erro se ele responder com falha nos primeiros segundos.
        const send = fetch("https://formsubmit.co/ajax/" + encodeURIComponent(emails[0]), {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          referrerPolicy: "strict-origin-when-cross-origin",
          body: JSON.stringify(body)
        }).then(async (r) => {
          const res = await r.json().catch(() => ({}));
          if (!r.ok || String(res.success) === "false") throw new Error(res.message || "envio");
          return true;
        });
        send.catch((err) => console.warn("RSVP:", err && err.message));
        await Promise.race([send, new Promise((ok) => setTimeout(ok, 2500))]);
      }
      form.reset();
      msg.textContent = data.get("vai") === "sim"
        ? "Presença confirmada. Nos vemos em Ouro Preto!"
        : "Recebemos sua resposta. Obrigado pelo carinho.";
    } catch {
      msg.textContent = "Não conseguimos enviar agora. Tente de novo em alguns minutos.";
    } finally {
      if (btn) btn.disabled = false;
    }
  });
  const gifts = $("#giftsLink");
  if (CONFIG.giftsUrl) { gifts.href = CONFIG.giftsUrl; $("#giftsMore").hidden = false; }

  // Lista de presentes (Pix gerado no site + cartão pelo link do Asaas)
  const list = $("#giftList");
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const P = CONFIG.pix || {};
  const pixOn = !!(P.chave && P.nome && P.cidade);
  const items = CONFIG.gifts;
  list.innerHTML = items.map((g, i) => {
    const btn = pixOn
      ? `<button type="button" class="gift__btn" data-gift="${i}">Presentear</button>`
      : g.url
        ? `<a class="gift__btn" href="${esc(g.url)}" target="_blank" rel="noopener">Presentear</a>`
        : `<span class="gift__btn is-soon">Em breve</span>`;
    return `
    <li class="gift rv" style="--i:${i % 3}">
      ${g.foto ? `<figure class="gift__ph"><img src="${esc(g.foto)}" alt="" width="520" height="390" loading="lazy" decoding="async"></figure>` : ""}
      <p class="gift__name">${esc(g.nome)}</p>
      <p class="gift__price">${brl(g.valor)}</p>
      ${btn}
    </li>`;
  }).join("");

  // Pix "copia e cola" (padrão BR Code do Banco Central)
  const clean = (t, n) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .\-@+]/g, "").trim().slice(0, n);
  const f = (id, v) => id + String(v.length).padStart(2, "0") + v;
  function crc16(str) {
    let c = 0xffff;
    for (let i = 0; i < str.length; i++) {
      c ^= str.charCodeAt(i) << 8;
      for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
    }
    return c.toString(16).toUpperCase().padStart(4, "0");
  }
  function pixCode(valor, txid) {
    const body = f("00", "01") +
      f("26", f("00", "br.gov.bcb.pix") + f("01", P.chave.trim())) +
      f("52", "0000") + f("53", "986") +
      (valor ? f("54", valor.toFixed(2)) : "") +
      f("58", "BR") + f("59", clean(P.nome, 25)) + f("60", clean(P.cidade, 15)) +
      f("62", f("05", txid)) + "6304";
    return body + crc16(body);
  }

  // Janela do presente
  const dlg = $("#giftDialog");
  if (!dlg) return;
  const qrBox = $("#gdQr"), codeBox = $("#gdCode"), copyBtn = $("#gdCopy"), card = $("#gdCard"), pixPart = $("#gdPix");
  function openGift(i) {
    const g = items[i];
    $("#gdName").textContent = g.nome;
    $("#gdPrice").textContent = g.livre ? "Você escolhe o valor" : brl(g.valor);
    pixPart.hidden = !pixOn;
    if (pixOn) {
      const code = pixCode(g.livre ? 0 : g.valor, "LG" + String(i + 1).padStart(2, "0"));
      codeBox.value = code;
      qrBox.innerHTML = "";
      if (window.QRCode) new QRCode(qrBox, { text: code, width: 220, height: 220, colorDark: "#2A2613", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
      $("#gdPixHint").textContent = g.livre ? "Abra o app do banco, escaneie o código e digite o valor que quiser." : "Abra o app do banco e escaneie o código. O valor já vem preenchido.";
    }
    card.hidden = !g.url;
    if (g.url) card.href = g.url;
    copyBtn.textContent = "Copiar código Pix";
    dlg.hidden = false;
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => dlg.classList.add("is-open"));
    $(".gd__close", dlg).focus();
  }
  function closeGift() {
    dlg.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    setTimeout(() => (dlg.hidden = true), 300);
  }
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-gift]"); if (b) openGift(+b.dataset.gift); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".gd__close")) closeGift(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !dlg.hidden) closeGift(); });
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(codeBox.value); }
    catch { codeBox.select(); document.execCommand && document.execCommand("copy"); }
    copyBtn.textContent = "Código copiado!";
  });
})();

/* ---------- Início ---------- */
showView(viewFromHash());
if (location.hash === "#lista") setTimeout(scrollLista, 400);
if (location.hash === "#beleza") setTimeout(openBeleza, 400);


/* ---------- Fotos do casal: clicar para ampliar ---------- */
(function lightbox() {
  const lb = document.getElementById("lightbox");
  if (!lb) return;
  const img = document.getElementById("lbImg"), count = document.getElementById("lbCount");
  const SEL = ".album__strip img, .noivado img, .chapter__photo img";
  let list = [], idx = 0, lastFocus = null, x0 = null;
  function show(i) {
    idx = (i + list.length) % list.length;
    const src = list[idx];
    img.src = src.currentSrc || src.src;
    img.alt = src.alt || "";
    count.textContent = list.length > 1 ? (idx + 1) + " / " + list.length : "";
    lb.classList.toggle("lb--single", list.length < 2);
  }
  function open(el) {
    const group = el.closest(".album__strip, .noivado, .chapters") || el.parentElement;
    const seen = new Set();
    list = [...group.querySelectorAll("img")].filter((i) => i.offsetParent && !seen.has(i.getAttribute("src")) && seen.add(i.getAttribute("src")));
    if (!list.length) list = [el];
    lastFocus = document.activeElement;
    show(Math.max(0, list.findIndex((i) => i.getAttribute("src") === el.getAttribute("src"))));
    lb.hidden = false;
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => lb.classList.add("is-open"));
    lb.querySelector(".lb__close").focus();
  }
  function close() {
    lb.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    setTimeout(() => { lb.hidden = true; img.removeAttribute("src"); }, 300);
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll(SEL).forEach((el) => {
    if (el.closest("[aria-hidden]")) return;
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Ampliar foto" + (el.alt ? ": " + el.alt : ""));
  });
  document.addEventListener("click", (e) => { const el = e.target.closest(SEL); if (el) open(el); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(SEL)) { e.preventDefault(); open(e.target); }
      return;
    }
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
  lb.addEventListener("click", (e) => {
    if (e.target.closest(".lb__close") || e.target === lb) return close();
    if (e.target.closest(".lb__nav--prev")) return show(idx - 1);
    if (e.target.closest(".lb__nav--next")) return show(idx + 1);
  });
  lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
  });
})();


/* ---------- Botão flutuante "Confirmar presença" ---------- */
(function rsvpFab() {
  const fab = document.getElementById("rsvpFab");
  if (!fab) return;
  const update = () => {
    const onRsvp = (location.hash || "#inicio") === "#presenca";
    fab.classList.toggle("is-on", !onRsvp && window.scrollY > 260);
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("hashchange", () => setTimeout(update, 50));
  update();
})();
