// ============================================================
//  CARREGADOR — junta o config.js com as configurações que o
//  salão salvou pelo painel (ficam na planilha do Google) e só
//  então abre o app. Guarda uma cópia no aparelho para abrir rápido.
// ============================================================
(function () {
  "use strict";
  const S = window.SALAO || (window.SALAO = {});
  S.agenda = S.agenda || {};
  const eu = document.currentScript;
  const scripts = (eu.dataset.scripts || "").split(/\s+/).filter(Boolean);
  const esperar = eu.dataset.esperar === "1"; // painel: sempre espera a versão mais nova
  const url = S.agenda.url || "";
  const CHAVE = "salao-config:" + (url || "teste");

  // o que o salão pode mudar pelo painel
  const TROCA = ["nome", "slogan", "cidade", "whatsapp", "cor", "tecnicas", "pedrarias"];
  const JUNTA = ["servicos", "comprimentos", "acabamentos", "decoracoes"];
  const AGENDA = ["sinalPercentual", "minutosParaPagar", "diasAFrente", "intervalo", "antecedenciaMinutos", "horasCancelamento", "toleranciaAtraso", "regrasExtras", "horarios", "folgas", "pix"];
  function aplicar(c) {
    if (!c || typeof c !== "object") return;
    TROCA.forEach(k => { if (c[k] !== undefined && c[k] !== null && c[k] !== "") S[k] = c[k]; });
    JUNTA.forEach(k => { if (c[k] && typeof c[k] === "object") S[k] = Object.assign({}, S[k] || {}, c[k]); });
    if (c.agenda) AGENDA.forEach(k => { if (c.agenda[k] !== undefined) S.agenda[k] = c.agenda[k]; });
  }
  // cor principal do salão: gera as variações (escura e clarinha)
  function hexRgb(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const mistura = (a, b, t) => "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
  function pintar() {
    const c = hexRgb(S.cor); if (!c) return;
    const r = document.documentElement.style;
    r.setProperty("--rose", S.cor);
    r.setProperty("--rose-d", mistura(c, [40, 20, 25], .28));
    r.setProperty("--rose-l", mistura(c, [255, 255, 255], .82));
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = S.cor;
  }

  let iniciado = false;
  function iniciar() {
    if (iniciado) return; iniciado = true;
    pintar();
    scripts.forEach(src => { const el = document.createElement("script"); el.src = src; el.async = false; document.body.appendChild(el); });
  }

  let cache = null;
  try { cache = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { cache = null; }
  if (cache) aplicar(cache);
  if (cache && !esperar) iniciar();

  // modo teste (sem planilha): as configurações ficam no próprio aparelho
  if (!url) {
    let t = null; try { t = JSON.parse(localStorage.getItem("agenda-config-teste") || "null"); } catch (e) {}
    if (t) aplicar(t);
    return iniciar();
  }

  const limite = setTimeout(iniciar, 3500);
  fetch(url, { method: "POST", body: JSON.stringify({ acao: "config" }), headers: { "Content-Type": "text/plain;charset=utf-8" } })
    .then(r => r.json())
    .then(r => {
      const nova = r && r.ok && r.config ? r.config : null;
      const mudou = JSON.stringify(nova) !== JSON.stringify(cache);
      if (nova) localStorage.setItem(CHAVE, JSON.stringify(nova)); else localStorage.removeItem(CHAVE);
      if (!iniciado) { clearTimeout(limite); aplicar(nova); iniciar(); return; }
      // já abriu com a cópia antiga: se mudou e a cliente está na tela inicial, recarrega sozinho
      if (mudou && !esperar) {
        const tela = document.body.dataset.tela;
        if (!tela || tela === "inicio") location.reload();
      }
    })
    .catch(() => { clearTimeout(limite); iniciar(); });
})();
