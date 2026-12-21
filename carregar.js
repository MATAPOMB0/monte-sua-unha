// ============================================================
//  CARREGADOR — suporta salão padrão (Planilha Google) E
//  qualquer salão criado em ?salao=<slug> (Supabase Multi-Salão
//  ou Modo Teste Local Multi-Salão).
// ============================================================
(function () {
  "use strict";
  const S = window.SALAO || (window.SALAO = {});
  S.agenda = S.agenda || {};
  const MS = window.MULTI_SALAO || {};
  const eu = document.currentScript;
  const scripts = (eu.dataset.scripts || "").split(/\s+/).filter(Boolean);
  const esperar = eu.dataset.esperar === "1";

  const slug = (new URLSearchParams(location.search).get("salao") || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  S._slug = slug;
  const temSupa = !!(slug && MS.supabaseUrl && MS.supabaseAnonKey);

  // Se estiver em modo Multi-Salão (?salao=...), não encosta na Planilha Google raiz
  if (slug) S.agenda.url = "";

  const url = S.agenda.url || "";
  const CHAVE = slug ? ("salao-config:multi:" + slug) : ("salao-config:" + (url || "teste"));

  const TROCA = ["nome", "slogan", "cidade", "whatsapp", "cor", "tecnicas", "pedrarias"];
  const JUNTA = ["servicos", "comprimentos", "acabamentos", "decoracoes"];
  const AGENDA = ["sinalPercentual", "minutosParaPagar", "diasAFrente", "intervalo", "antecedenciaMinutos", "horasCancelamento", "toleranciaAtraso", "regrasExtras", "horarios", "folgas", "pix"];
  function aplicar(c) {
    if (!c || typeof c !== "object") return;
    TROCA.forEach(k => { if (c[k] !== undefined && c[k] !== null && c[k] !== "") S[k] = c[k]; });
    JUNTA.forEach(k => { if (c[k] && typeof c[k] === "object") S[k] = Object.assign({}, S[k] || {}, c[k]); });
    if (c.agenda) AGENDA.forEach(k => { if (c.agenda[k] !== undefined) S.agenda[k] = c.agenda[k]; });
  }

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

  function erroSalaoNaoEncontrado() {
    const app = document.getElementById("app");
    if (app) {
      app.innerHTML = `<div class="painel" style="max-width:460px;margin:40px auto;text-align:center;">
        <h2>Salão não encontrado</h2>
        <p class="sub">O endereço <b>?salao=${slug}</b> ainda não existe.</p>
        <a class="btn full" href="criar.html" style="display:block;text-decoration:none;margin-top:12px;">Criar minha agenda agora →</a>
      </div>`;
    }
  }

  // ---- MODO MULTI-SALÃO (?salao=<slug>) ----
  if (slug) {
    if (!temSupa) {
      // Modo Teste Local Multi-Salão (funciona direto no navegador antes de ligar Supabase)
      try {
        const db = JSON.parse(localStorage.getItem("multi-salao-local") || "{}");
        if (!db[slug]) return erroSalaoNaoEncontrado();
        aplicar(db[slug].config);
        return iniciar();
      } catch (e) { return erroSalaoNaoEncontrado(); }
    }
    let cache = null;
    try { cache = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) {}
    if (cache) aplicar(cache);
    if (cache && !esperar) iniciar();

    const limite = setTimeout(iniciar, 4000);
    fetch(MS.supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/agenda_rpc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": MS.supabaseAnonKey,
        "Authorization": "Bearer " + MS.supabaseAnonKey
      },
      body: JSON.stringify({ p_slug: slug, p_payload: { acao: "config" } })
    })
      .then(r => r.json())
      .then(r => {
        clearTimeout(limite);
        if (!r || !r.ok) { if (!iniciado) erroSalaoNaoEncontrado(); return; }
        const nova = r.config || null;
        const mudou = JSON.stringify(nova) !== JSON.stringify(cache);
        if (nova) localStorage.setItem(CHAVE, JSON.stringify(nova));
        if (!iniciado) { aplicar(nova); iniciar(); return; }
        if (mudou && !esperar && (!document.body.dataset.tela || document.body.dataset.tela === "inicio")) location.reload();
      })
      .catch(() => { clearTimeout(limite); iniciar(); });
    return;
  }

  // ---- MODO PADRÃO (SALÃO RAIZ / PLANILHA GOOGLE) ----
  let cache = null;
  try { cache = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { cache = null; }
  if (cache) aplicar(cache);
  if (cache && !esperar) iniciar();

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
      if (mudou && !esperar) {
        const tela = document.body.dataset.tela;
        if (!tela || tela === "inicio") location.reload();
      }
    })
    .catch(() => { clearTimeout(limite); iniciar(); });
})();
