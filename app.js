(function () {
  "use strict";
  const CFG = window.SALAO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // ============================================================
  //  CATÁLOGO (conhecimento de nail designer)
  // ============================================================
  const TODAS_TECNICAS = [
    { id: "fibra", nome: "Fibra de vidro", alonga: true,
      desc: "Alongamento com fios de fibra e gel. Fica fino, leve e muito natural. Dura de 3 a 4 semanas, manutenção a cada 21 dias." },
    { id: "gel_molde", nome: "Gel (tip ou molde F1)", alonga: true,
      desc: "Alongamento em gel moldado. Estrutura firme e brilho intenso, ótimo para formatos marcados como bailarina e stiletto." },
    { id: "acrilico", nome: "Acrílico (porcelana)", alonga: true,
      desc: "Pó + líquido. O mais resistente: ideal para quem quebra unha fácil, trabalha com as mãos ou quer comprimentos extremos." },
    { id: "polygel", nome: "Polygel", alonga: true,
      desc: "Mistura de gel com acrílico. Leve, resistente e sem cheiro forte. Ótimo equilíbrio entre naturalidade e força." },
    { id: "banho_gel", nome: "Banho de gel (blindagem)", alonga: false,
      desc: "Camada de gel sobre a sua unha natural. Fortalece, protege e ajuda a crescer, sem alongar." },
    { id: "esmalte_gel", nome: "Esmaltação em gel", alonga: false,
      desc: "Esmalte em gel na unha natural, seca na cabine e mantém o brilho por até 3 semanas." },
    { id: "tradicional", nome: "Esmaltação tradicional", alonga: false,
      desc: "O esmalte comum de sempre. Rápido e econômico, dura cerca de 1 semana." }
  ];
  // só aparecem as técnicas que o salão colocou no config.js
  const TECNICAS = TODAS_TECNICAS.filter(t => window.SALAO.tecnicas && window.SALAO.tecnicas[t.id]);
  const CURTO = { fibra: "Fibra", gel_molde: "Gel", acrilico: "Acrílico", polygel: "Polygel", banho_gel: "Banho de gel", esmalte_gel: "Esmalte em gel", tradicional: "Esmalte" };
  // se a técnica não é feita no salão, troca pela mais parecida que ela faz
  function tecOk(id) {
    if (TECNICAS.some(t => t.id === id)) return id;
    const orig = TODAS_TECNICAS.find(t => t.id === id) || { alonga: true };
    const igual = TECNICAS.find(t => t.alonga === orig.alonga);
    return (igual || TECNICAS[0]).id;
  }
  const SERVICOS = [
    { id: "aplicacao", nome: "Aplicação nova" },
    { id: "manutencao", nome: "Manutenção" },
    { id: "remocao", nome: "Remoção + nova" }
  ];
  const FORMATOS = [
    { id: "amendoado", nome: "Amendoado", dica: "Afinado e feminino. O queridinho da fibra." },
    { id: "quadrado", nome: "Quadrado", dica: "Moderno e marcante." },
    { id: "squoval", nome: "Quadrado arredondado", dica: "Cantos suaves: o mais resistente no dia a dia." },
    { id: "redondo", nome: "Redondo", dica: "Prático e discreto, ótimo para unhas curtas." },
    { id: "oval", nome: "Oval", dica: "Alonga os dedos. Clássico e elegante." },
    { id: "bailarina", nome: "Bailarina", dica: "Ponta reta e laterais afinadas. A partir do médio." },
    { id: "stiletto", nome: "Stiletto", dica: "Pontudo e ousado. Pede comprimento." },
    { id: "batom", nome: "Batom", dica: "Ponta inclinada, diferente e fashion." }
  ];
  const COMPRIMENTOS = [
    { id: "curto", nome: "Curto", f: 1.15, dica: "Na ponta do dedo. Prático." },
    { id: "medio", nome: "Médio", f: 1.5, dica: "Um pouco além do dedo. O mais pedido." },
    { id: "longo", nome: "Longo", f: 1.95, dica: "Elegante, pede alongamento." },
    { id: "extra", nome: "Extra longo", f: 2.45, dica: "Impacto total. Manutenção a cada 15–21 dias." }
  ];
  const ACABAMENTOS = [
    { id: "brilho", nome: "Brilho" },
    { id: "matte", nome: "Matte (fosco)" },
    { id: "cromado", nome: "Cromado / espelhado", gel: true },
    { id: "perolado", nome: "Perolado" },
    { id: "glitter", nome: "Glitter" },
    { id: "olho_de_gato", nome: "Olho de gato", gel: true },
    { id: "holografico", nome: "Holográfico / aurora", gel: true }
  ];
  const DECORACOES = [
    { id: "nenhum", nome: "Lisa" },
    { id: "francesinha", nome: "Francesinha" },
    { id: "baby_boomer", nome: "Baby boomer" },
    { id: "ombre", nome: "Degradê (ombré)" },
    { id: "meia_lua", nome: "Meia-lua" },
    { id: "marmore", nome: "Marmorizada" },
    { id: "linhas", nome: "Linhas finas" },
    { id: "poa", nome: "Poá (bolinhas)" },
    { id: "coracoes", nome: "Coração" },
    { id: "floral", nome: "Florzinha" },
    { id: "encapsulada", nome: "Encapsulada (foil)" }
  ];
  const PALETAS = [
    { nome: "Nudes", cores: [["#f3d6cf", "Nude rosado"], ["#f1cfc4", "Rosa leitoso"], ["#e7b9a8", "Nude pêssego"], ["#d9a38f", "Nude caramelo"], ["#b98068", "Nude canela"], ["#8a5a48", "Chocolate"]] },
    { nome: "Rosas", cores: [["#f7c6d0", "Rosa bebê"], ["#ef9bb0", "Rosa chiclete"], ["#e6a1a8", "Rosé"], ["#d9577a", "Pink"], ["#c43d6b", "Magenta"]] },
    { nome: "Vermelhos e vinhos", cores: [["#e86a4f", "Coral"], ["#e2332e", "Vermelho vivo"], ["#b3141f", "Vermelho clássico"], ["#8e1b2b", "Marsala"], ["#5a0f24", "Vinho"]] },
    { nome: "Neutros", cores: [["#ffffff", "Branco"], ["#f6f1e9", "Off-white"], ["#c9c3bd", "Cinza claro"], ["#6b6466", "Grafite"], ["#1d1a1c", "Preto"]] },
    { nome: "Cores", cores: [["#9fc5e8", "Azul bebê"], ["#2f4f9a", "Azul royal"], ["#b7d7b0", "Verde menta"], ["#3f6b4c", "Verde musgo"], ["#c9b3e6", "Lilás"], ["#f6dd7a", "Amarelo manteiga"], ["#f3a35c", "Laranja"]] },
    { nome: "Metais", cores: [["#c9a24a", "Dourado"], ["#c0c0c8", "Prata"], ["#d7a08f", "Rose gold"]] }
  ];
  const NOME_COR = {};
  PALETAS.forEach(p => p.cores.forEach(([h, n]) => (NOME_COR[h] = n)));
  const nomeCor = h => NOME_COR[h.toLowerCase()] || "cor personalizada (" + h + ")";

  const PELES = ["#f6d7c3", "#e8b896", "#c98e66", "#9a6444", "#6a4130"];
  const DEDOS = ["Polegar", "Indicador", "Médio", "Anelar", "Mínimo"];
  // posição de cada dedo na mão (viewBox 420x340)
  const POS = [
    { x: 345, y: 212, fw: 62, a: 20 },
    { x: 280, y: 145, fw: 54, a: 6 },
    { x: 208, y: 128, fw: 56, a: 0 },
    { x: 138, y: 143, fw: 53, a: -5 },
    { x: 74, y: 188, fw: 45, a: -11 }
  ];
  const PASSOS = ["Técnica", "Formato", "Comprimento", "Cor", "Decoração", (window.SALAO && window.SALAO.agenda && window.SALAO.agenda.horarios) ? "Agendar" : "Enviar"];

  const byId = (arr, id) => arr.find(x => x.id === id);

  // ============================================================
  //  ESTADO
  // ============================================================
  const unha = (o = {}) => Object.assign({ cor: "#f3d6cf", acabamento: "brilho", design: "nenhum", cor2: "#ffffff", pedrarias: false }, o);
  const novoEstado = () => ({
    tela: "inicio", passo: 0,
    tecnica: tecOk("fibra"), servico: "aplicacao", formato: "amendoado", comprimento: "medio",
    pele: PELES[1], mao: 2,
    unhas: [0, 1, 2, 3, 4].map(() => unha()),
    sel: [0, 1, 2, 3, 4],
    cliente: { nome: "", tel: "", data: "", hora: "", obs: "", zap: "", email: "" },
    ag: { data: "", hora: "", reserva: null },
    foto: "",
    quiz: { i: 0, r: {} }
  });
  let st = novoEstado();
  try {
    const salvo = JSON.parse(localStorage.getItem("monte-sua-unha") || "null");
    if (salvo && salvo.unhas) st = Object.assign(novoEstado(), salvo);
    if (!st.ag) st.ag = { data: "", hora: "", reserva: null };
    st.tecnica = tecOk(st.tecnica);
  } catch (e) { /* ignora */ }
  let salvarT = 0;
  const salvar = () => { clearTimeout(salvarT); salvarT = setTimeout(salvarJa, 400); };
  const salvarJa = () => {
    try { localStorage.setItem("monte-sua-unha", JSON.stringify(st)); }
    catch (e) { st.foto = ""; try { localStorage.setItem("monte-sua-unha", JSON.stringify(st)); } catch (e2) {} }
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) salvarJa(); });

  // ============================================================
  //  CORES / UTIL
  // ============================================================
  const hex2rgb = h => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = (r, g, b) => "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f2 = v => Math.round(v * 100) / 100;
  function rng(seedStr) {
    let s = 0; for (const c of seedStr) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
    s = s || 12345;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  const dinheiro = v => CFG.moeda + " " + Math.round(v).toLocaleString("pt-BR");
  const horas = m => { m = Math.round(m / 5) * 5; const h = Math.floor(m / 60), r = m % 60; return h ? h + "h" + (r ? String(r).padStart(2, "0") : "") : r + " min"; };

  // ============================================================
  //  DESENHO DAS UNHAS (SVG)
  // ============================================================
  function sharedDefs() {
    return `
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".78"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ringSpec" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff" stop-opacity=".95"/>
      <stop offset=".48" stop-color="#fff" stop-opacity=".82"/><stop offset=".85" stop-color="#fff" stop-opacity=".26"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="softSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2=".15">
      <stop offset="0" stop-color="#2a1618" stop-opacity=".22"/><stop offset=".18" stop-color="#fff6f2" stop-opacity=".55"/>
      <stop offset=".42" stop-color="#fff" stop-opacity=".18"/><stop offset=".68" stop-color="#ffe7dc" stop-opacity=".62"/>
      <stop offset=".88" stop-color="#3a1c1e" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".38"/>
    </linearGradient>
    <radialGradient id="pearl" cx=".36" cy=".30" r=".78">
      <stop offset="0" stop-color="#fff" stop-opacity=".68"/><stop offset=".42" stop-color="#ffe8ef" stop-opacity=".28"/>
      <stop offset=".75" stop-color="#e2eeff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="holo" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#ff9ad5" stop-opacity=".36"/><stop offset=".28" stop-color="#9ad8ff" stop-opacity=".34"/>
      <stop offset=".52" stop-color="#b5ffcf" stop-opacity=".32"/><stop offset=".76" stop-color="#fff29a" stop-opacity=".34"/>
      <stop offset="1" stop-color="#d0a8ff" stop-opacity=".38"/>
    </linearGradient>
    <linearGradient id="volume" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#180806" stop-opacity=".40"/><stop offset=".09" stop-color="#240c08" stop-opacity=".16"/>
      <stop offset=".24" stop-color="#000" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".09"/>
      <stop offset=".76" stop-color="#000" stop-opacity="0"/><stop offset=".91" stop-color="#240c08" stop-opacity=".18"/>
      <stop offset="1" stop-color="#180806" stop-opacity=".42"/>
    </linearGradient>
    <radialGradient id="matteVelvet" cx=".46" cy=".38" r=".68">
      <stop offset="0" stop-color="#fff" stop-opacity=".11"/><stop offset=".55" stop-color="#fff" stop-opacity=".02"/>
      <stop offset="1" stop-color="#0d0605" stop-opacity=".16"/>
    </radialGradient>
    <radialGradient id="apex" cx=".48" cy=".46" r=".52">
      <stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".65" stop-color="#fff" stop-opacity=".05"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gem" cx=".35" cy=".35" r=".7">
      <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#e8eef7"/><stop offset="1" stop-color="#93a5c0"/>
    </radialGradient>`;
  }

  function nailPath(shape, w, L, plateTop, thumb) {
    const h = w / 2, c = w * 0.42;
    let d = `M ${f2(-h)} 0 C ${f2(-h)} ${f2(c)} ${f2(h)} ${f2(c)} ${f2(h)} 0 `;
    const P = (...v) => v.map(f2).join(" ");
    // nunca afina abaixo das laterais reais da placa da foto (evita degrau e sobra no polegar)
    const yBase = plateTop ? Math.min(-L * 0.42, plateTop + w * 0.14) : -L * 0.42;
    const tx = thumb ? -w * 0.025 : 0; // polegar em 3/4: ponta acompanha o eixo do dedo sem sair para fora
    const tipH = L + yBase; // altura livre acima das laterais
    switch (shape) {
      case "quadrado": case "squoval": {
        const k = w * (shape === "quadrado" ? 0.08 : 0.26), ht = h * (thumb ? 0.92 : 0.96);
        d += `L ${P(ht + tx, -L + k)} Q ${P(ht + tx, -L, ht + tx - k, -L)} L ${P(-ht + tx + k, -L)} Q ${P(-ht + tx, -L, -ht + tx, -L + k)}`; break;
      }
      case "redondo": {
        const rr = Math.min(h * 0.98, Math.max(h * 0.55, tipH));
        d += `L ${P(h * 0.98, -L + rr)} A ${P(h * 0.98, rr)} 0 0 0 ${P(-h * 0.98, -L + rr)}`; break;
      }
      case "oval":
        d += `L ${P(h * 0.98, yBase)} C ${P(h * 0.96, yBase - tipH * 0.62, tx + w * 0.30, -L, tx, -L)} C ${P(tx - w * 0.30, -L, -h * 0.96, yBase - tipH * 0.62, -h * 0.98, yBase)}`; break;
      case "stiletto": {
        const tip = w * 0.055;
        d += `L ${P(h, yBase)} C ${P(h * 0.96, yBase - tipH * 0.42, tx + w * 0.16, -L * 0.95, tx + tip, -L * 0.985)} Q ${P(tx, -L, tx - tip, -L * 0.985)} C ${P(tx - w * 0.16, -L * 0.95, -h * 0.96, yBase - tipH * 0.42, -h, yBase)}`; break;
      }
      case "bailarina": {
        const t = w * 0.25, k = w * 0.075;
        d += `L ${P(h, yBase)} L ${P(tx + t + k * 0.4, -L + k)} Q ${P(tx + t, -L, tx + t - k, -L)} L ${P(tx - t + k, -L)} Q ${P(tx - t, -L, tx - t - k * 0.4, -L + k)} L ${P(-h, yBase)}`; break;
      }
      case "batom": d += `L ${P(h, Math.min(-L * 0.72, yBase))} L ${P(-h + w * 0.08, -L + w * 0.03)} Q ${P(-h, -L, -h, -L + w * 0.12)}`; break;
      default: // amendoado
        d += `L ${P(h, yBase)} C ${P(h * 0.96, yBase - tipH * 0.56, tx + w * 0.20, -L, tx, -L)} C ${P(tx - w * 0.20, -L, -h * 0.96, yBase - tipH * 0.56, -h, yBase)}`;
    }
    return d + " Z";
  }

  const heart = (cx, cy, s) => `M ${f2(cx)} ${f2(cy + s * 0.4)} C ${f2(cx - s * 0.95)} ${f2(cy - s * 0.2)} ${f2(cx - s * 0.5)} ${f2(cy - s * 0.9)} ${f2(cx)} ${f2(cy - s * 0.42)} C ${f2(cx + s * 0.5)} ${f2(cy - s * 0.9)} ${f2(cx + s * 0.95)} ${f2(cy - s * 0.2)} ${f2(cx)} ${f2(cy + s * 0.4)} Z`;
  function flor(cx, cy, r, cor) {
    let s = "";
    for (let k = 0; k < 5; k++) s += `<ellipse cx="${f2(cx)}" cy="${f2(cy - r * 0.55)}" rx="${f2(r * 0.36)}" ry="${f2(r * 0.55)}" fill="${cor}" transform="rotate(${k * 72} ${f2(cx)} ${f2(cy)})"/>`;
    return s + `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r * 0.26)}" fill="#f2c14e"/>`;
  }

  // desenha uma unha (coordenadas locais: cutícula em y=0, ponta em y=-L)
  // plate (opcional): contorno real da unha na foto -> base/cutícula perfeitas
  let LUZ_FORA = null;  // quando é uma lista, o reflexo vai para uma camada leve separada
  let LEVE = false;     // miniaturas: sem desfoque/sombra (muito mais rápido)
  function nailSVG(n, shape, w, L, pid, bedOv, plate, thumb) {
    const bed = bedOv ? Math.min(bedOv, L * 0.85) : Math.min(w, L * 0.72);
    const path = nailPath(shape, w, L, plate ? plate.top : 0, thumb);
    const R = rng(pid + n.design + n.acabamento);
    const X = f2(-w), Y = f2(-L - 6), W = f2(w * 2), H = f2(L + w + 12);
    let defs, recorte, contorno;
    if (plate) {
      // extensão (formato escolhido) só acima da placa real; a placa define cutícula e laterais
      const yCorte = plate.top + w * 0.15;
      defs = `<clipPath id="${pid}up"><rect x="${f2(-2 * w)}" y="${f2(-L - 20)}" width="${f2(4 * w)}" height="${f2(L + 20 + yCorte)}"/></clipPath>
        <clipPath id="${pid}up2"><rect x="${f2(-2 * w)}" y="${f2(-L - 20)}" width="${f2(4 * w)}" height="${f2(L + 20 + plate.top)}"/></clipPath>
        <filter id="${pid}mf" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.35"/></filter>
        <filter id="${pid}ao" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="${f2(Math.max(0.9, w * 0.025))}"/></filter>
        <mask id="${pid}c" maskUnits="userSpaceOnUse" x="${f2(-2 * w)}" y="${f2(-L - 20)}" width="${f2(4 * w)}" height="${f2(L + 2 * w + 20)}">
          <g ${LEVE ? "" : `filter="url(#${pid}mf)"`}><path d="${plate.d}" fill="#fff" stroke="#fff" stroke-width="${f2(w * 0.036)}" stroke-linejoin="round"/><path d="${path}" fill="#fff" clip-path="url(#${pid}up)"/></g></mask>`;
      recorte = `mask="url(#${pid}c)"`;
      contorno = `<path d="${path}" fill="none" stroke="rgba(43,24,18,.11)" stroke-width="${f2(Math.max(0.45, w * 0.01))}" clip-path="url(#${pid}up2)"/>`;
    } else {
      defs = `<clipPath id="${pid}c"><path d="${path}"/></clipPath>`;
      recorte = `clip-path="url(#${pid}c)"`;
      contorno = `<path d="${path}" fill="none" stroke="rgba(43,24,18,.13)" stroke-width="${f2(Math.max(0.45, w * 0.01))}"/>`;
    }
    let b = "";
    const full = fill => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${fill}"/>`;

    // base com profundidade natural (mais encorpada na cutícula, luminosa no ápice)
    let base = n.cor;
    if (n.acabamento === "cromado") base = mix(n.cor, "#fff6f2", 0.14);
    if (n.acabamento === "olho_de_gato") base = mix(n.cor, "#0a0305", 0.44);
    if (n.design === "encapsulada") base = mix(n.cor, "#ffffff", 0.22);
    if (n.design === "baby_boomer" || n.design === "ombre") {
      const bb = n.design === "baby_boomer";
      defs += `<linearGradient id="${pid}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(w * 0.34)}" x2="0" y2="${f2(-L)}">
        <stop offset="0" stop-color="${mix(base, "#240e0a", 0.12)}"/><stop offset="${bb ? 0.32 : 0.15}" stop-color="${base}"/><stop offset="${bb ? 0.86 : 0.9}" stop-color="${n.cor2}"/></linearGradient>`;
      b += full(`url(#${pid}g)`);
    } else {
      const clara = luzClara(n);
      defs += `<linearGradient id="${pid}bs" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(w * 0.4)}" x2="0" y2="${f2(-L)}">
        <stop offset="0" stop-color="${mix(base, "#1e0b08", clara ? 0.13 : 0.22)}"/><stop offset=".35" stop-color="${base}"/>
        <stop offset=".85" stop-color="${mix(base, "#ffffff", clara ? 0.07 : 0.03)}"/><stop offset="1" stop-color="${mix(base, "#1e0b08", 0.08)}"/></linearGradient>`;
      b += full(`url(#${pid}bs)`);
    }

    // decoração
    const c2 = n.cor2;
    switch (n.design) {
      case "francesinha": {
        const s = w * 0.16;
        const sorriso = `M ${f2(-w)} ${f2(-bed + s)} L ${f2(-w / 2)} ${f2(-bed + s)} Q 0 ${f2(-bed - 3 * s)} ${f2(w / 2)} ${f2(-bed + s)} L ${f2(w)} ${f2(-bed + s)}`;
        defs += `<filter id="${pid}fb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f2(w * 0.012)}"/></filter>
          <linearGradient id="${pid}ft" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(-bed + s)}" x2="0" y2="${f2(-L)}">
          <stop offset="0" stop-color="${c2}" stop-opacity=".88"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${mix(c2, "#e9e2dc", .25)}"/></linearGradient>`;
        b += `<path d="${sorriso} L ${f2(w)} ${f2(-L - 10)} L ${f2(-w)} ${f2(-L - 10)} Z" fill="url(#${pid}ft)" filter="url(#${pid}fb)"/>`;
        b += `<path d="${sorriso}" fill="none" stroke="${mix(c2, "#000", .35)}" stroke-opacity=".12" stroke-width="${f2(w * 0.02)}" filter="url(#${pid}fb)"/>`;
        break;
      }
      case "meia_lua":
        b += `<path d="M ${f2(-w * 0.42)} ${f2(w * 0.5)} Q ${f2(-w * 0.42)} ${f2(-w * 0.34)} 0 ${f2(-w * 0.34)} Q ${f2(w * 0.42)} ${f2(-w * 0.34)} ${f2(w * 0.42)} ${f2(w * 0.5)} Z" fill="${c2}"/>`;
        break;
      case "marmore":
        for (let k = 0; k < 3; k++) {
          const x0 = (R() - 0.5) * w, x3 = (R() - 0.5) * w;
          const d = `M ${f2(x0)} ${f2(w * 0.5)} C ${f2((R() - 0.5) * w * 1.6)} ${f2(-L * 0.3)} ${f2((R() - 0.5) * w * 1.6)} ${f2(-L * 0.65)} ${f2(x3)} ${f2(-L - 5)}`;
          b += `<path d="${d}" stroke="${c2}" stroke-opacity=".25" stroke-width="${f2(w * 0.12)}" fill="none"/>`;
          b += `<path d="${d}" stroke="${c2}" stroke-opacity=".85" stroke-width="${f2(0.6 + R() * 1.2)}" fill="none"/>`;
        }
        break;
      case "linhas":
        b += `<line x1="${f2(-w)}" y1="${f2(-L * 0.2)}" x2="${f2(w)}" y2="${f2(-L * 0.78)}" stroke="${c2}" stroke-width="${f2(w * 0.05)}"/>`;
        b += `<line x1="${f2(-w)}" y1="${f2(-L * 0.2 + w * 0.2)}" x2="${f2(w)}" y2="${f2(-L * 0.78 + w * 0.2)}" stroke="${c2}" stroke-width="${f2(w * 0.025)}"/>`;
        break;
      case "poa": {
        const sp = w * 0.26, r = w * 0.055; let row = 0;
        for (let y = w * 0.3; y > -L - sp; y -= sp * 0.87, row++)
          for (let x = -w / 2 - sp + (row % 2 ? sp / 2 : 0); x < w / 2 + sp; x += sp)
            b += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${c2}"/>`;
        break;
      }
      case "coracoes":
        b += `<path d="${heart(0, -L * 0.52, w * 0.34)}" fill="${c2}"/>`;
        b += `<path d="${heart(-w * 0.22, -L * 0.25, w * 0.14)}" fill="${c2}" opacity=".8"/>`;
        break;
      case "floral":
        b += `<ellipse cx="${f2(w * 0.02)}" cy="${f2(-L * 0.42)}" rx="${f2(w * 0.07)}" ry="${f2(w * 0.16)}" fill="#7fae7a" transform="rotate(-40 ${f2(w * 0.02)} ${f2(-L * 0.42)})"/>`;
        b += flor(w * 0.14, -L * 0.56, w * 0.3, c2);
        b += flor(-w * 0.2, -L * 0.3, w * 0.17, c2);
        break;
      case "encapsulada":
        for (let k = 0; k < 12; k++) {
          const cx = (R() - 0.5) * w, cy = -R() * L * 0.95, s = w * (0.06 + R() * 0.1);
          const col = k % 3 === 0 ? "#d9b45a" : c2;
          b += `<path d="M ${f2(cx)} ${f2(cy - s)} L ${f2(cx + s * 0.9)} ${f2(cy + s * 0.3)} L ${f2(cx - s * 0.6)} ${f2(cy + s * 0.7)} Z" fill="${col}" opacity="${f2(0.6 + R() * 0.4)}" transform="rotate(${Math.round(R() * 360)} ${f2(cx)} ${f2(cy)})"/>`;
        }
        break;
    }

    // acabamento (shader realista por tipo de top coat / efeito)
    switch (n.acabamento) {
      case "matte":
        b += `<rect x="${f2(-w / 2)}" y="${Y}" width="${f2(w)}" height="${H}" fill="url(#matteVelvet)"/>`;
        break;
      case "cromado":
        b += `<rect x="${f2(-w / 2)}" y="${Y}" width="${f2(w)}" height="${H}" fill="url(#chrome)" opacity=".88"/>`;
        b += `<ellipse cx="${f2(-w * 0.06)}" cy="${f2(-L * 0.45)}" rx="${f2(w * 0.46)}" ry="${f2(L * 0.46)}" fill="url(#pearl)" opacity=".75"/>`;
        break;
      case "perolado": b += full("url(#pearl)"); break;
      case "holografico": b += full("url(#holo)"); break;
      case "olho_de_gato": {
        const glow = mix(n.cor, "#ffe9dd", 0.62);
        const halo = mix(n.cor, "#ffffff", 0.82);
        defs += `<radialGradient id="${pid}cat" cx=".56" cy=".42" r=".58" fx=".52" fy=".36">
          <stop offset="0" stop-color="${halo}" stop-opacity=".86"/><stop offset=".32" stop-color="${glow}" stop-opacity=".55"/>
          <stop offset=".68" stop-color="${n.cor}" stop-opacity=".22"/><stop offset="1" stop-color="#080204" stop-opacity=".35"/></radialGradient>
          <filter id="${pid}cb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f2(w * 0.07)}"/></filter>`;
        b += `<rect x="${f2(-w / 2)}" y="${Y}" width="${f2(w)}" height="${H}" fill="url(#${pid}cat)"/>`;
        b += `<ellipse cx="${f2(w * 0.05)}" cy="${f2(-L * 0.46)}" rx="${f2(w * 0.16)}" ry="${f2(L * 0.34)}" fill="${halo}" opacity=".52" transform="rotate(-18 ${f2(w * 0.05)} ${f2(-L * 0.46)})" ${LEVE ? "" : `filter="url(#${pid}cb)"`}/>`;
        break;
      }
      case "glitter": {
        const cols = ["#ffffff", mix(n.cor, "#ffffff", 0.65), "#f7e6b2", "#fff5fa"];
        const qtd = Math.round((w * L) / 7);
        for (let k = 0; k < qtd; k++) {
          const gx = (R() - 0.5) * w * 0.94, gy = w * 0.34 - R() * (L + w * 0.34);
          const gr = 0.32 + R() * 0.78;
          b += `<circle cx="${f2(gx)}" cy="${f2(gy)}" r="${f2(gr)}" fill="${cols[k % 4]}" opacity="${f2(0.45 + R() * 0.55)}"/>`;
          if (k % 14 === 0) {
            const s = gr * 2.4;
            b += `<path d="M ${f2(gx)} ${f2(gy - s)} L ${f2(gx + s * 0.25)} ${f2(gy - s * 0.25)} L ${f2(gx + s)} ${f2(gy)} L ${f2(gx + s * 0.25)} ${f2(gy + s * 0.25)} L ${f2(gx)} ${f2(gy + s)} L ${f2(gx - s * 0.25)} ${f2(gy + s * 0.25)} L ${f2(gx - s)} ${f2(gy)} L ${f2(gx - s * 0.25)} ${f2(gy - s * 0.25)} Z" fill="#fff" opacity=".88"/>`;
          }
        }
        break;
      }
    }
    // efeito 3D fotorrealista: curvatura C-curve casada com a cor (sem sujar cores claras de marrom!)
    const clara = luzClara(n);
    const sombra = mix(base, clara ? "#7a533e" : "#0e0306", clara ? 0.26 : 0.44);
    const volOp = n.acabamento === "matte" ? 0.28 : 0.38;
    defs += `<linearGradient id="${pid}vol" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${sombra}" stop-opacity="${f2(volOp)}"/><stop offset=".13" stop-color="${sombra}" stop-opacity="${f2(volOp * 0.28)}"/>
      <stop offset=".30" stop-color="#000" stop-opacity="0"/><stop offset=".50" stop-color="#fff" stop-opacity="${n.acabamento === "matte" ? 0.06 : 0.11}"/>
      <stop offset=".74" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="${sombra}" stop-opacity="${f2(volOp * 0.30)}"/>
      <stop offset="1" stop-color="${sombra}" stop-opacity="${f2(volOp * 1.05)}"/></linearGradient>`;
    b += `<rect x="${f2(-w / 2)}" y="${Y}" width="${f2(w)}" height="${H}" fill="url(#${pid}vol)"/>`;
    b += `<ellipse cx="0" cy="${f2(-bed * 0.56)}" rx="${f2(w * 0.44)}" ry="${f2(bed * 0.58)}" fill="url(#apex)" opacity="${n.acabamento === "matte" ? 0.3 : 0.85}"/>`;
    // sombra limpa de cuticulagem russa seguindo o contorno anatômico exato da placa
    const cutOp = clara ? (plate ? 0.14 : 0.18) : (plate ? 0.24 : 0.30);
    defs += `<linearGradient id="${pid}cut" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(w * 0.44)}" x2="0" y2="${f2(-w * 0.22)}">
      <stop offset="0" stop-color="${sombra}" stop-opacity="${cutOp}"/><stop offset=".45" stop-color="${sombra}" stop-opacity="${f2(cutOp * 0.30)}"/>
      <stop offset="1" stop-color="${sombra}" stop-opacity="0"/></linearGradient>`;
    b += `<rect x="${f2(-w)}" y="${f2(-w * 0.22)}" width="${f2(w * 2)}" height="${f2(w * 0.72)}" fill="url(#${pid}cut)"/>`;
    if (plate && !LEVE)
      b += `<path d="${plate.d}" fill="none" stroke="${sombra}" stroke-width="${f2(w * 0.085)}" opacity="${clara ? 0.12 : 0.22}" filter="url(#${pid}ao)"/>`;
    // reflexo duplo de ring-light / top coat espelhado (efeito vidro molhado igual foto real)
    if (n.acabamento !== "matte") {
      const spOp = (n.acabamento === "cromado" || n.acabamento === "olho_de_gato") ? 0.96 : 0.92;
      const c1 = `M ${f2(-w * 0.18)} ${f2(-L * 0.87)} Q ${f2(-w * 0.32)} ${f2(-L * 0.44)} ${f2(-w * 0.18)} ${f2(-L * 0.08)} Q ${f2(-w * 0.24)} ${f2(-L * 0.44)} ${f2(-w * 0.11)} ${f2(-L * 0.85)} Z`;
      const c1b = `M ${f2(-w * 0.06)} ${f2(-L * 0.82)} Q ${f2(-w * 0.15)} ${f2(-L * 0.45)} ${f2(-w * 0.07)} ${f2(-L * 0.16)} Q ${f2(-w * 0.11)} ${f2(-L * 0.45)} ${f2(-w * 0.02)} ${f2(-L * 0.80)} Z`;
      const c2 = `M ${f2(-w * 0.10)} ${f2(-L * 0.90)} Q ${f2(-w * 0.36)} ${f2(-L * 0.46)} ${f2(-w * 0.22)} ${f2(-L * 0.04)} Q ${f2(0)} ${f2(-L * 0.45)} ${f2(w * 0.06)} ${f2(-L * 0.88)} Z`;
      const c3 = `M ${f2(w * 0.16)} ${f2(-L * 0.82)} Q ${f2(w * 0.26)} ${f2(-L * 0.65)} ${f2(w * 0.19)} ${f2(-L * 0.46)} Q ${f2(w * 0.19)} ${f2(-L * 0.65)} ${f2(w * 0.13)} ${f2(-L * 0.80)} Z`;
      (LUZ_FORA || { push: t => (b += t) }).push(`<g class="luz" data-w="${f2(w)}">`
        + `<path d="${c2}" fill="url(#softSheen)" opacity=".48"/>`
        + `<path d="${c1}" fill="url(#ringSpec)" opacity="${spOp}"/>`
        + `<path d="${c1b}" fill="url(#ringSpec)" opacity="${f2(spOp * 0.62)}"/>`
        + `<path d="${c3}" fill="url(#ringSpec)" opacity=".45"/></g>`);
    }
    // brilho sutil na borda livre (espessura do top coat sem contornar demais cores escuras)
    defs += `<linearGradient id="${pid}edge" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(-bed)}" x2="0" y2="${f2(-L)}">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".65" stop-color="#fff" stop-opacity="${n.acabamento === "matte" ? 0.08 : 0.22}"/>
      <stop offset="1" stop-color="#fff" stop-opacity="${n.acabamento === "matte" ? 0.12 : 0.36}"/></linearGradient>`;
    b += `<path d="${path}" fill="none" stroke="url(#${pid}edge)" stroke-width="${f2(w * 0.038)}"/>`;

    // pedrarias perto da cutícula
    let gems = "";
    if (n.pedrarias) {
      [[0, w * 0.1], [-w * 0.2, w * 0.07], [w * 0.2, w * 0.07], [-w * 0.33, w * 0.045], [w * 0.33, w * 0.045]].forEach(([x, r]) => {
        gems += `<circle cx="${f2(x)}" cy="${f2(-w * 0.16)}" r="${f2(r)}" fill="url(#gem)" stroke="#fff" stroke-opacity=".7" stroke-width=".4"/>`;
      });
    }
    return { defs, path, recorte, body: `<g ${recorte}>${b}${gems}</g>${contorno}` };
  }

  // a mão inteira
  const MAOS = (CFG.maos || []).filter(m => m && m.foto && m.unhas && m.unhas.length === 5);
  const FOTO_DATA = {}; // fotos em base64 para gerar a imagem de envio
  MAOS.forEach(m => fetch(m.foto).then(r => r.blob()).then(b => new Promise(ok => {
    const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b);
  })).then(d => (FOTO_DATA[m.foto] = d)).catch(() => {}));
  // ---------- a mão da própria cliente (foto dela + 3 toques por unha) ----------
  const CHAVE_MINHA = "monte-sua-unha-minha-mao";
  // contorno típico de unha (normalizado) para recortar a base na foto da cliente
  const PLACA_MODELO = "3.2,26 -3,26 -8.5,24.8 -13.5,22.5 -17.8,19 -21,14.7 -23.7,9 -25.6,2 -27.2,-7 -30.3,-39 -29.9,-41 -28.8,-42.4 -26,-44.1 -18.2,-48 -11.8,-50.1 -5.2,-51.3 0,-51.7 5.2,-51.3 10,-50.6 15.2,-49.1 21.5,-46.6 27,-43.6 29.5,-41.7 30.4,-39.8 28.5,-23.3 27,-5.5 25,4.5 22.8,11.2 19.4,17.2 14.8,21.7 9.8,24.4 3.2,26"
    .split(" ").map(t => t.split(",").map(Number));
  function unhaDe3(a, b, c) {
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const w = Math.hypot(b.x - a.x, b.y - a.y) * 1.04;
    const ang = Math.atan2(c.x - m.x, -(c.y - m.y)) * 180 / Math.PI;
    const bed = Math.hypot(c.x - m.x, c.y - m.y);
    const sy = bed * 0.9 / 51.7;
    const p = PLACA_MODELO.map(([x, y]) => `${f2(x / 58 * w * 1.04)},${f2(y > 0 ? y / 58 * w : y * sy)}`).join(" ");
    return { x: m.x, y: m.y, w, a: ang, b: bed, p };
  }
  function montarMinha(d) {
    if (!d || !d.foto || !d.pts || d.pts.length < 15) return null;
    const unhas = [0, 1, 2, 3, 4].map(i => unhaDe3(d.pts[i * 3], d.pts[i * 3 + 1], d.pts[i * 3 + 2]));
    return { foto: d.foto, pele: d.pele || "#d4a382", fundo: d.fundo || "#eeeae4", largura: d.largura, altura: d.altura, unhas, minha: true };
  }
  let MINHA = null;
  try { MINHA = montarMinha(JSON.parse(localStorage.getItem(CHAVE_MINHA) || "null")); } catch (e) { MINHA = null; }
  const maoAtual = s => (s.mao === "minha" && MINHA) ? MINHA : MAOS[Math.min(+s.mao || 0, MAOS.length - 1)];

  // cores claras/nude ficam um pouco translúcidas como gel de verdade
  const luzClara = n => { const [r, g, b] = hex2rgb(n.cor); return (0.299 * r + 0.587 * g + 0.114 * b) > 170; };

  const PLACAS = new Map();
  function placa(u) {
    if (!u.p) return null;
    if (!PLACAS.has(u.p)) {
      const pts = u.p.trim().split(/\s+/).map(t => t.split(",").map(Number));
      const top = Math.min(...pts.map(q => q[1]));
      const alto = pts.filter(q => q[1] < top + u.w * 0.25).map(q => q[0]);
      PLACAS.set(u.p, { d: "M " + pts.map(q => q.join(" ")).join(" L ") + " Z", top, larg: Math.max(...alto) - Math.min(...alto) });
    }
    return PLACAS.get(u.p);
  }

  function maoFotoSVG(s, opt) {
    const pid = opt.pid || "p", m = opt.mao || maoAtual(s);
    const comp = byId(COMPRIMENTOS, s.comprimento) || COMPRIMENTOS[1];
    const href = opt.embed ? (FOTO_DATA[m.foto] || m.foto) : m.foto;
    const sd = f2(m.unhas[2].w * 0.075);
    let defs = `<filter id="${pid}sh" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="${sd}"/></filter>
      <filter id="${pid}sf" x="-25%" y="-50%" width="150%" height="200%"><feGaussianBlur stdDeviation="${f2(sd * 0.32)}"/></filter>`;
    let body = `<image href="${href}" x="0" y="0" width="${m.largura}" height="${m.altura}"/>`;
    let luzes = "";
    LEVE = !!opt.leve;
    [4, 3, 2, 1, 0].forEach(i => {
      const u = m.unhas[i], pl0 = placa(u), w = pl0 ? Math.max(u.w, pl0.larg) : u.w;
      const plate = placa(u);
      // comprimento: curto = pouco além da ponta natural; garante cobertura total da borda natural (inclusive no polegar)
      const minL = plate ? Math.abs(plate.top) + w * (i === 0 ? 0.36 : 0.24) : u.b + w * 0.15;
      const L = Math.max(minL, u.b + w * (0.15 + (comp.f - 1.15) * 1.1));
      if (opt.luzFora) LUZ_FORA = [];
      const nail = nailSVG(s.unhas[i], s.formato, w, L, pid + i, u.b, plate, i === 0);
      if (LUZ_FORA) {
        if (LUZ_FORA.length) luzes += `<g transform="translate(${f2(u.x)} ${f2(u.y)}) rotate(${f2(u.a)})"><clipPath id="${pid}${i}lz"><path d="${nail.path}"/></clipPath><g clip-path="url(#${pid}${i}lz)">${LUZ_FORA.join("")}</g></g>`;
        LUZ_FORA = null;
      }
      defs += nail.defs;
      const sel = opt.interativo && s.sel.includes(i) && s.sel.length < 5;
      body += `<g transform="translate(${f2(u.x)} ${f2(u.y)}) rotate(${f2(u.a)})" class="dedo" data-i="${i}">
        ${opt.leve ? "" : `<path d="${nail.path}" fill="#24110b" opacity=".22" filter="url(#${pid}sh)" transform="translate(${f2(w * 0.04)} ${f2(w * 0.06)})" ${plate ? `clip-path="url(#${pid}${i}up2)"` : ""}/>`}
        ${nail.body}
        ${opt.leve ? "" : `<g ${nail.recorte}><image href="${href}" width="${m.largura}" height="${m.altura}" transform="rotate(${f2(-u.a)}) translate(${f2(-u.x)} ${f2(-u.y)})" style="mix-blend-mode:multiply" opacity="${luzClara(s.unhas[i]) ? 0.05 : 0.07}"/></g>`}
        ${plate || opt.leve ? "" : `<path d="M ${f2(-w * 0.48)} ${f2(w * 0.01)} C ${f2(-w * 0.46)} ${f2(w * 0.44)} ${f2(w * 0.46)} ${f2(w * 0.44)} ${f2(w * 0.48)} ${f2(w * 0.01)}" fill="none" stroke="${m.pele}" stroke-width="${f2(w * 0.04)}" stroke-linecap="round" opacity=".60" filter="url(#${pid}sf)"/>`}
        ${sel ? `<path d="${nail.path}" fill="none" stroke="#fff" stroke-width="${f2(w * 0.05)}" stroke-dasharray="${f2(w * 0.12)} ${f2(w * 0.07)}" transform="scale(1.12)"/>` : ""}
      </g>`;
    });
    const extra = opt.standalone ? `<defs>${sharedDefs()}</defs>` : "";
    // enquadra só a região da mão (cabe a unha extra longa)
    const U = m.unhas, wMed = U[2].w;
    const topoUnha = Math.min(...U.map(u => u.y - u.b - u.w * (0.15 + 1.3 * 1.1)));
    let vx0 = Math.max(0, Math.min(...U.map(u => u.x)) - wMed * 2.2);
    let vx1 = Math.min(m.largura, Math.max(...U.map(u => u.x)) + wMed * 1.6);
    let vy0 = Math.max(0, topoUnha - wMed * 0.5);
    let vy1 = Math.min(m.altura, vy0 + (vx1 - vx0) * 1.12);
    const vb = opt.inteira ? `0 0 ${m.largura} ${m.altura}` : [vx0, vy0, vx1 - vx0, vy1 - vy0].map(Math.round).join(" ");
    LEVE = false;
    const svg = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${opt.attrs || ""}>${extra}<defs>${defs}</defs>${body}</svg>`;
    if (!opt.luzFora) return svg;
    // palco: foto pesada parada + camada de luz leve por cima (só ela redesenha ao mexer)
    const [, , vw, vh] = vb.split(" ").map(Number);
    return `<div class="palco" data-vb="${vb}" style="--ar:${f2(vw / vh)}">${svg}<svg class="camada-luz" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${luzes}</svg></div>`;
  }

  function maoSVG(s, opt = {}) {
    if (MAOS.length) return maoFotoSVG(s, opt);
    const pid = opt.pid || "p";
    const bg = opt.bg || "#f6e4e4";
    const comp = byId(COMPRIMENTOS, s.comprimento) || COMPRIMENTOS[1];
    const pele = s.pele;
    let defs = `<linearGradient id="${pid}sk" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${mix(pele, "#000", .14)}"/><stop offset=".3" stop-color="${pele}"/>
      <stop offset=".55" stop-color="${mix(pele, "#fff", .08)}"/><stop offset=".78" stop-color="${pele}"/>
      <stop offset="1" stop-color="${mix(pele, "#000", .18)}"/></linearGradient>
      <linearGradient id="${pid}fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${bg}" stop-opacity="0"/><stop offset="1" stop-color="${bg}"/></linearGradient>`;
    let body = "";
    [4, 3, 2, 1, 0].forEach(i => {
      const P = POS[i], w = P.fw * 0.74, L = w * comp.f, bed = Math.min(w, L * 0.72);
      const top = -bed * 0.9, fw = P.fw;
      const dedo = `M ${f2(-fw / 2)} 420 L ${f2(-fw / 2)} ${f2(top + fw / 2)} A ${f2(fw / 2)} ${f2(fw * 0.45)} 0 0 1 ${f2(fw / 2)} ${f2(top + fw / 2)} L ${f2(fw / 2)} 420 Z`;
      const nail = nailSVG(s.unhas[i], s.formato, w, L, pid + i);
      defs += nail.defs;
      const sel = opt.interativo && s.sel.includes(i) && s.sel.length < 5;
      const h = w / 2;
      body += `<g transform="translate(${P.x} ${P.y}) rotate(${P.a})" class="dedo" data-i="${i}">
        <path d="${dedo}" fill="url(#${pid}sk)"/>
        <path d="${nail.path}" fill="#000" opacity=".18" transform="translate(.8 1.6)"/>
        <path d="M ${f2(-h - 3)} 3 C ${f2(-h - 3)} ${f2(w * 0.42 + 6)} ${f2(h + 3)} ${f2(w * 0.42 + 6)} ${f2(h + 3)} 3" fill="none" stroke="${mix(pele, "#000", .2)}" stroke-opacity=".35" stroke-width="2.2"/>
        ${nail.body}
        ${sel ? `<path d="${nail.path}" fill="none" stroke="#c97b84" stroke-width="2.4" stroke-dasharray="5 3" transform="translate(0 -1) scale(1.12)"/>` : ""}
      </g>`;
    });
    body += `<rect x="0" y="270" width="420" height="72" fill="url(#${pid}fade)" pointer-events="none"/>`;
    const extra = opt.standalone ? `<defs>${sharedDefs()}</defs>` : "";
    return `<svg viewBox="0 0 420 340" xmlns="http://www.w3.org/2000/svg" ${opt.attrs || ""}>${extra}<defs>${defs}</defs>${body}</svg>`;
  }

  // miniatura macro real em um dedo de verdade (para os botões de formato, comprimento, acabamento e decoração)
  function miniUnha(n, shape, compF, pid, fixF) {
    if (MAOS.length) {
      const m = maoAtual(st) || MAOS[0];
      const u = m.unhas[2], plate = placa(u), w = plate ? Math.max(u.w, plate.larg) : u.w;
      const minL = plate ? Math.abs(plate.top) + w * 0.24 : u.b + w * 0.15;
      const L = Math.max(minL, u.b + w * (0.15 + (compF - 1.15) * 1.1));
      const Lv = Math.max(minL, u.b + w * (0.15 + ((fixF || compF) - 1.15) * 1.1));
      const nail = nailSVG(n, shape, w, L, pid, u.b, plate, false);
      const sd = f2(w * 0.075);
      const defs = `<filter id="${pid}sh" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="${sd}"/></filter>${nail.defs}`;
      const vw = w * 2.55, vh = Math.max(Lv + w * 1.45, w * 3.15);
      const vx = u.x - vw / 2, vy = u.y - Lv - w * 0.32;
      return `<div class="mini-wrap"><svg class="mini-foto" viewBox="${f2(vx)} ${f2(vy)} ${f2(vw)} ${f2(vh)}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>
        <image href="${m.foto}" x="0" y="0" width="${m.largura}" height="${m.altura}"/>
        <g transform="translate(${f2(u.x)} ${f2(u.y)}) rotate(${f2(u.a)})">
          <path d="${nail.path}" fill="#24110b" opacity=".20" filter="url(#${pid}sh)" transform="translate(${f2(w * 0.04)} ${f2(w * 0.06)})" ${plate ? `clip-path="url(#${pid}up2)"` : ""}/>
          ${nail.body}
        </g></svg></div>`;
    }
    const w = 30, L = w * compF, Lv = w * (fixF || compF);
    const nail = nailSVG(n, shape, w, L, pid);
    const vbH = Lv + w * 0.55 + 8;
    return `<svg viewBox="${-w * 0.8} ${-Lv - 4} ${w * 1.6} ${vbH}" xmlns="http://www.w3.org/2000/svg"><defs>${nail.defs}</defs>${nail.body}</svg>`;
  }

  // ============================================================
  //  PREÇO E AVISOS
  // ============================================================
  function estimativa(s) {
    const t = CFG.tecnicas[s.tecnica], sv = CFG.servicos[s.servico], c = CFG.comprimentos[s.comprimento];
    let preco = t.preco * sv.fator + sv.add + c.preco;
    let tempo = t.tempo * sv.tFator + sv.tAdd + c.tempo;
    s.unhas.forEach(n => {
      const a = CFG.acabamentos[n.acabamento], d = CFG.decoracoes[n.design];
      preco += a.preco + d.preco + (n.pedrarias ? CFG.pedrarias.preco : 0);
      tempo += a.tempo + d.tempo + (n.pedrarias ? CFG.pedrarias.tempo : 0);
    });
    return { preco, tempo };
  }

  function avisos(s) {
    const out = [];
    const tec = byId(TECNICAS, s.tecnica);
    if ((s.formato === "stiletto" || s.formato === "bailarina") && s.comprimento === "curto")
      out.push(`O formato ${byId(FORMATOS, s.formato).nome} fica mais bonito a partir do comprimento médio.`);
    if (s.tecnica === "tradicional" && s.unhas.some(n => byId(ACABAMENTOS, n.acabamento).gel))
      out.push("Cromado, olho de gato e holográfico são feitos com gel. Escolha esmaltação em gel ou alongamento.");
    if (!tec.alonga && s.servico === "manutencao" && s.tecnica !== "banho_gel")
      out.push("Manutenção é para alongamento ou banho de gel. Para esmaltação, escolha \"Aplicação nova\".");
    if (s.comprimento === "extra" && s.formato === "quadrado")
      out.push("Quadrado extra longo exige estrutura reforçada. A profissional vai avaliar na hora.");
    return out;
  }

  // ============================================================
  //  INSPIRAÇÕES PRONTAS
  // ============================================================
  const todas = o => [0, 1, 2, 3, 4].map(() => unha(o));
  const comDestaque = (o, d, dedos = [3]) => [0, 1, 2, 3, 4].map(i => unha(dedos.includes(i) ? Object.assign({}, o, d) : o));
  const INSP = [
    { nome: "Francesinha clássica", sub: "Fibra · amendoado", foto: "insp/01_francesinha.jpg", tecnica: "fibra", formato: "amendoado", comprimento: "medio",
      unhas: todas({ cor: "#f3d6cf", design: "francesinha", cor2: "#ffffff" }) },
    { nome: "Baby boomer", sub: "Fibra · quadrado arred.", foto: "insp/02_babyboomer.jpg", tecnica: "fibra", formato: "squoval", comprimento: "medio",
      unhas: todas({ cor: "#f1cfc4", design: "baby_boomer", cor2: "#fffaf6" }) },
    { nome: "Vermelho clássico", sub: "Esmalte em gel · amendoado", foto: "insp/03_vermelho.jpg", tecnica: "esmalte_gel", formato: "amendoado", comprimento: "medio",
      unhas: todas({ cor: "#c8181f" }) },
    { nome: "Nude seda elegante", sub: "Gel · amendoado", foto: "insp/04_nude.jpg", tecnica: "gel_molde", formato: "amendoado", comprimento: "medio",
      unhas: todas({ cor: "#e2b29d" }) },
    { nome: "Glazed rosé perolado", sub: "Banho de gel · curto", foto: "insp/05_cromado.jpg", tecnica: "banho_gel", formato: "squoval", comprimento: "curto",
      unhas: todas({ cor: "#e6a1a8", acabamento: "cromado" }) },
    { nome: "Preto espelhado", sub: "Gel · amendoado", foto: "insp/06_preto.jpg", tecnica: "gel_molde", formato: "amendoado", comprimento: "medio",
      unhas: todas({ cor: "#191618", acabamento: "brilho" }) },
    { nome: "Marmorizada caramelo", sub: "Gel · oval", foto: "insp/07_marmorizada.jpg", tecnica: "gel_molde", formato: "oval", comprimento: "medio",
      unhas: comDestaque({ cor: "#f3d6cf", design: "francesinha", cor2: "#ffffff" }, { design: "marmore", cor2: "#9e5c3b" }, [3]) },
    { nome: "Olho de gato bronze", sub: "Gel · amendoado", foto: "insp/08_cateye.jpg", tecnica: "gel_molde", formato: "amendoado", comprimento: "medio",
      unhas: todas({ cor: "#6d3b2f", acabamento: "olho_de_gato" }) }
  ];
  INSP.forEach(p => {
    const t = tecOk(p.tecnica);
    if (t !== p.tecnica) { p.sub = p.sub.replace(/^[^·]+·/, CURTO[t] + " ·"); p.tecnica = t; }
    if (!TODAS_TECNICAS.find(x => x.id === t).alonga && (p.comprimento === "longo" || p.comprimento === "extra")) p.comprimento = "medio";
  });
  function aplicarInsp(p) {
    Object.assign(st, { tecnica: p.tecnica, formato: p.formato, comprimento: p.comprimento, servico: "aplicacao" });
    st.unhas = p.unhas.map(u => Object.assign({}, u));
    st.sel = [0, 1, 2, 3, 4];
  }

  // ============================================================
  //  QUIZ
  // ============================================================
  const QUIZ = [
    { id: "unhas", q: "Como estão suas unhas hoje?", ops: [
      ["fracas", "💔", "Fracas, quebram fácil"], ["saudaveis", "💅", "Saudáveis, crescem bem"],
      ["roidas", "😬", "Roídas ou muito curtinhas"], ["alongadas", "✨", "Já uso alongamento"]] },
    { id: "maos", q: "Você usa muito as mãos no dia a dia?", sub: "Digitar, limpar a casa, cozinhar, academia, cuidar de criança…", ops: [
      ["muito", "🏋️", "Muito, minhas mãos não param"], ["medio", "🙂", "Mais ou menos"], ["pouco", "☕", "Pouco"]] },
    { id: "comp", q: "Qual comprimento você sonha?", ops: [
      ["curto", "🤏", "Curtinha e prática"], ["medio", "👌", "Média, passando um pouco do dedo"],
      ["longo", "💃", "Longa e elegante"], ["extra", "👑", "Bem longa, para chamar atenção"]] },
    { id: "estilo", q: "Qual estilo tem mais a sua cara?", ops: [
      ["discreta", "🤍", "Discreta e natural"], ["classica", "🌹", "Clássica e elegante"],
      ["fashion", "🔥", "Ousada e fashion"], ["delicada", "🌸", "Delicada e romântica"]] },
    { id: "dura", q: "Quanto tempo você quer que dure?", ops: [
      ["1sem", "📅", "Uma semana já está bom"], ["3sem", "🗓️", "De 2 a 3 semanas"], ["4sem", "💎", "O máximo possível (3 a 4 semanas)"]] }
  ];

  function recomendar(r) {
    let porque = [];
    let comp = r.comp, tecnica, formato, servico = "aplicacao";
    const precisaAlongar = comp === "longo" || comp === "extra" || r.unhas === "roidas" || r.unhas === "alongadas";
    if (precisaAlongar) {
      if (r.unhas === "alongadas") servico = "manutencao";
      if (comp === "curto" && r.unhas === "roidas") comp = "medio";
      if (r.maos === "muito" || comp === "extra") {
        tecnica = "acrilico";
        porque.push(["Acrílico", r.maos === "muito" ? "você usa muito as mãos e ele é o alongamento mais resistente." : "aguenta bem comprimentos extremos sem quebrar."]);
      } else if (r.estilo === "discreta" || r.estilo === "delicada") {
        tecnica = "fibra";
        porque.push(["Fibra de vidro", "fica fina e leve, parece unha natural, que combina com o seu estilo."]);
      } else if (r.estilo === "fashion") {
        tecnica = "gel_molde";
        porque.push(["Gel", "segura bem formatos marcados e dá um brilho intenso."]);
      } else {
        tecnica = "polygel";
        porque.push(["Polygel", "é leve e resistente ao mesmo tempo, ótimo para o dia a dia."]);
      }
      if (r.unhas === "roidas") porque.push(["Alongamento", "cobre a unha roída e ainda ajuda a perder o hábito."]);
    } else if (r.dura === "1sem") {
      tecnica = r.unhas === "fracas" ? "banho_gel" : "tradicional";
      porque.push(tecnica === "banho_gel"
        ? ["Banho de gel", "suas unhas quebram fácil e ele protege, mesmo sem alongar."]
        : ["Esmaltação tradicional", "rápida e econômica para quem troca de cor toda semana."]);
    } else if (r.unhas === "fracas") {
      tecnica = "banho_gel";
      porque.push(["Banho de gel", "fortalece a unha natural e ajuda a crescer, sem alongar."]);
    } else {
      tecnica = "esmalte_gel";
      porque.push(["Esmaltação em gel", "brilho de unha feita por semanas, na sua unha natural."]);
    }
    if (r.maos === "muito" && comp === "curto") formato = "squoval";
    else if (r.estilo === "fashion") formato = comp === "curto" ? "quadrado" : (comp === "medio" ? "bailarina" : "stiletto");
    else if (r.estilo === "discreta") formato = comp === "curto" ? "redondo" : "oval";
    else if (r.estilo === "classica") formato = comp === "curto" ? "oval" : "amendoado";
    else formato = comp === "curto" ? "redondo" : "amendoado";
    if (r.maos === "muito" && (formato === "stiletto" || formato === "bailarina")) formato = "squoval";
    const fNome = byId(FORMATOS, formato).nome;
    porque.push([fNome, r.maos === "muito" ? "cantos suaves resistem melhor a quem usa muito as mãos." : byId(FORMATOS, formato).dica]);

    let unhas, ideia;
    switch (r.estilo) {
      case "discreta": unhas = todas({ cor: "#f3d6cf" }); ideia = "Nude rosado com brilho: combina com tudo."; break;
      case "classica": unhas = todas({ cor: "#f3d6cf", design: "francesinha", cor2: "#ffffff" }); ideia = "Francesinha: elegante e atemporal."; break;
      case "fashion": unhas = comDestaque({ cor: "#1d1a1c" }, { acabamento: "cromado", cor: "#c0c0c8" }); ideia = "Preto com uma unha cromada de destaque."; break;
      default: unhas = comDestaque({ cor: "#f7c6d0" }, { design: "floral", cor2: "#ffffff", cor: "#f7c6d0" }); ideia = "Rosa bebê com florzinha no anelar.";
    }
    porque.push(["Ideia de cor", ideia]);
    const tFinal = tecOk(tecnica);
    if (tFinal !== tecnica) {
      const de = TODAS_TECNICAS.find(t => t.id === tecnica), para = TODAS_TECNICAS.find(t => t.id === tFinal);
      porque = porque.map(([t, d]) => de.nome.startsWith(t) || t.startsWith(CURTO[tecnica]) ? [para.nome, "é a opção do salão que mais combina com o que você respondeu. " + para.desc.split(".")[0] + "."] : [t, d]);
      if (!para.alonga && (comp === "longo" || comp === "extra")) comp = "medio";
    }
    return { tecnica: tFinal, formato, comprimento: comp, servico, unhas, porque };
  }

  // ============================================================
  //  RENDER
  // ============================================================
  const app = $("#app");
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function render() {
    salvar();
    app.classList.remove("tela-entra"); void app.offsetWidth; app.classList.add("tela-entra");
    if (["agendar", "desmarcar", "meus"].includes(st.tela) && !agendaLigada()) st.tela = "inicio";
    document.body.dataset.tela = ["quiz", "montador", "minhamao", "agendar", "desmarcar", "meus"].includes(st.tela) ? st.tela : "inicio";
    if (st.tela === "quiz") renderQuiz();
    else if (st.tela === "agendar") renderAgendarDireto();
    else if (st.tela === "desmarcar") renderDesmarcar();
    else if (st.tela === "meus") renderMeus();
    else if (st.tela === "montador") renderMontador();
    else if (st.tela === "minhamao") renderMinhaMao();
    else renderInicio();
  }

  function renderInicio() {
    const comAgenda = agendaLigada();
    const sinal = comAgenda ? AGD.cfg.sinalPercentual : 0;
    // serviços e valores vindos do config.js
    const precoTec = id => (CFG.tecnicas[id] || {}).preco || 0;
    const tempoTec = id => (CFG.tecnicas[id] || {}).tempo || 0;
    const sv = CFG.servicos || {};
    const menor = Math.min(...TECNICAS.map(t => precoTec(t.id)));
    const manut = sv.manutencao ? Math.min(...TECNICAS.filter(t => t.alonga).map(t => precoTec(t.id) * sv.manutencao.fator + sv.manutencao.add)) : 0;
    const remo = sv.remocao ? sv.remocao.add : 0;
    const linhasServ = TECNICAS.map(t => {
      const par = (t.nome.match(/\((.*)\)/) || [])[1];
      return { nome: t.alonga ? "Alongamento em " + (CURTO[t.id] || t.nome).toLowerCase() : t.nome.replace(/\s*\(.*\)/, ""),
        desc: par ? par[0].toUpperCase() + par.slice(1) : (t.alonga ? "Alongamento" : "Na unha natural"), preco: precoTec(t.id), tempo: tempoTec(t.id) };
    });
    if (manut > 0) linhasServ.push({ nome: "Manutenção", desc: TECNICAS.filter(t => t.alonga).length > 1 ? "A partir de · a cada 21 dias" : "A cada 21 dias", preco: manut, tempo: 0 });
    if (remo > 0) linhasServ.push({ nome: "Remoção", desc: "Somada ao serviço novo", preco: remo, mais: true, tempo: sv.remocao.tAdd || 0 });
    const amostra = ["#f3d6cf", "#e6a1a8", "#b3141f", "#5a0f24", "#c9a24a"];
    const ICO = {
      mao: '<svg viewBox="0 0 24 24"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1.5v-6a1.5 1.5 0 0 1 3 0V12m0-5.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.6-2.2L3.6 14.6a1.5 1.5 0 0 1 2.3-1.9L8 15"/></svg>',
      cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
      cor: '<svg viewBox="0 0 24 24"><path d="M12 3.5c4.7 0 8.5 3.4 8.5 7.6 0 2.6-2.1 4.2-4.6 4.2h-1.6a1.6 1.6 0 0 0-1.2 2.7 1.6 1.6 0 0 1-1.1 2.7c-4.7 0-8.5-3.8-8.5-8.6S7.3 3.5 12 3.5z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/></svg>',
      zap: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 1.8 1.7 3.8 4 4.8l1.2-1.1 1.8.8c-.2 1.2-1 1.8-2.1 1.8C10.6 15.8 8 13 8 10c0-1 .6-1.8 1.7-2l.8 1.8z"/></svg>'
    };
    const zapLink = CFG.whatsapp ? `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo app " + CFG.nome + " e tenho uma dúvida.")}` : "";
    const prox = comAgenda ? meusProximos()[0] : null;
    app.innerHTML = `
      ${prox ? `<button class="h-proximo" id="h-proximo"><span class="h-proximo-ico">${ICO.cal}</span><span><small>Seu próximo horário</small><b>${esc(quandoTxt(prox.data, prox.hora))}</b></span><i>Meus agendamentos →</i></button>` : ""}
      <section class="h-hero">
        <div class="h-texto">
          <span class="h-selo"><i></i>${comAgenda ? "Agenda aberta" : "Monte e mande para o salão"}${CFG.cidade ? " · " + CFG.cidade : ""}</span>
          <h1 class="h-titulo">Monte a sua unha <em>antes de chegar.</em></h1>
          <p class="h-sub">Escolha formato, cor e decoração, veja na hora como fica na mão${comAgenda ? " e já garanta o seu horário" : " e mande pronto para o salão"}.</p>
          <div class="h-botoes">
            <button class="btn h-btn" data-go="montador">Montar minha unha <span aria-hidden="true">→</span></button>
            <button class="btn sec h-btn" data-go="quiz">Me ajuda a escolher</button>
          </div>
          ${comAgenda ? `<button class="h-so-agendar" data-go="agendar">${ICO.cal}<span><b>Só quero agendar</b><small>Sem montar a unha: escolha o serviço e o horário</small></span><i aria-hidden="true">→</i></button>` : ""}
          <ul class="h-fatos">
            <li><b>2 min</b><span>para montar</span></li>
            ${comAgenda ? `<li><b>${sinal}%</b><span>de sinal no Pix</span></li>` : ""}
            <li><b>${dinheiro(menor)}</b><span>a partir de</span></li>
          </ul>
        </div>
        <div class="h-foto">
          <div class="h-arco" data-go="montador" role="button" tabindex="0" aria-label="Abrir provador de unhas">
            <img class="h-arco-foto" src="insp/hero_unha.jpg" alt="Acabamento real em gel feito em mesa">
          </div>
          <div class="h-flut h-f1"><span class="h-bolinhas">${amostra.map(c => `<i style="background:${c}"></i>`).join("")}</span><small>Mais de 30 cores</small></div>
          <div class="h-flut h-f2"><b>${TECNICAS.map(t => CURTO[t.id] || t.nome).join(" · ")}</b><small>feito por ${CFG.nome}</small></div>
        </div>
      </section>

      <section class="h-bloco">
        <div class="h-cab"><span class="h-num">01</span><h2>Como funciona</h2></div>
        <ol class="h-passos">
          <li><span class="h-ico">${ICO.cor}</span><b>Monte</b><p>Formato, comprimento, cor e decoração, unha por unha, vendo ao vivo.</p></li>
          <li><span class="h-ico">${ICO.cal}</span><b>${comAgenda ? "Agende" : "Envie"}</b><p>${comAgenda ? `Escolha um horário livre e garanta com ${sinal}% de sinal no Pix.` : "Mande o pedido pronto pelo WhatsApp do salão."}</p></li>
          <li><span class="h-ico">${ICO.mao}</span><b>Chegue e relaxe</b><p>A gente já sabe exatamente o que fazer. É só sentar e aproveitar.</p></li>
        </ol>
      </section>

      <section class="h-bloco">
        <div class="h-cab"><span class="h-num">02</span><h2>Comece por uma inspiração</h2><span class="h-dica">deslize →</span></div>
        <div class="grid-insp">
          ${INSP.map((p, i) => `<button class="insp" data-insp="${i}"><div class="insp-midia">${p.foto ? `<img class="insp-foto" src="${p.foto}" alt="${esc(p.nome)}">` : maoSVG(Object.assign({ pele: st.pele }, p), { pid: "in" + i })}<span class="insp-tag">Provar na mão →</span></div><b>${p.nome}</b><small>${CURTO[tecOk(p.tecnica)] || ""} · ${byId(FORMATOS, p.formato).nome}</small></button>`).join("")}
        </div>
      </section>

      <section class="h-bloco">
        <div class="h-cab"><span class="h-num">03</span><h2>Serviços e valores</h2></div>
        <ul class="h-servicos">
          ${linhasServ.map(s => `<li><div><b>${s.nome}</b><small>${s.desc}${s.tempo ? " · " + horas(s.tempo) : ""}</small></div><i></i><span>${s.mais ? "+ " : ""}${dinheiro(s.preco)}</span></li>`).join("")}
        </ul>
        <p class="h-obs">Decoração, pedrarias e comprimento extra entram no valor final, que aparece enquanto você monta.</p>
      </section>

      <section class="h-final">
        <h2>Pronta para ficar linda?</h2>
        <p>Monte agora e chegue no salão com tudo resolvido.</p>
        <div class="h-botoes">
          <button class="btn h-btn h-claro" data-go="montador">Montar minha unha <span aria-hidden="true">→</span></button>
          ${comAgenda ? `<button class="btn h-btn h-contorno" data-go="agendar">Só agendar horário</button>` : ""}
          ${zapLink ? `<a class="h-zap" href="${zapLink}" target="_blank" rel="noopener">${ICO.zap}Tirar dúvida no WhatsApp</a>` : ""}
        </div>
      </section>`;
    $$("[data-go]", app).forEach(b => b.onclick = () => {
      if (b.dataset.go === "quiz") st.quiz = { i: 0, r: {} };
      else if (b.dataset.go === "montador") st.passo = 0;
      st.tela = b.dataset.go; render(); scrollTo(0, 0);
    });
    const hp = $("#h-proximo"); if (hp) hp.onclick = abrirMeus;
    $$("[data-insp]", app).forEach(b => b.onclick = () => {
      aplicarInsp(INSP[+b.dataset.insp]); st.tela = "montador"; st.passo = 3; render(); scrollTo(0, 0);
      toast("Inspiração aplicada! Agora é só personalizar.");
    });
  }

  function renderQuiz() {
    const z = st.quiz;
    if (z.i >= QUIZ.length) return renderResultado();
    const q = QUIZ[z.i];
    app.innerHTML = `<div class="quiz painel">
      <div class="barra"><i style="width:${(z.i / QUIZ.length) * 100}%"></i></div>
      <p class="sub" style="margin:0 0 4px">Pergunta ${z.i + 1} de ${QUIZ.length}</p>
      <h2>${q.q}</h2>${q.sub ? `<p class="sub">${q.sub}</p>` : `<div style="height:12px"></div>`}
      <div class="opcoes lista">${q.ops.map(([v, e, t]) => `<button class="op ${z.r[q.id] === v ? "on" : ""}" data-v="${v}"><span class="emo">${e}</span><b>${t}</b></button>`).join("")}</div>
      <div class="nav"><button class="btn ghost" id="q-voltar">‹ Voltar</button></div>
    </div>`;
    $$("[data-v]", app).forEach(b => b.onclick = () => { z.r[q.id] = b.dataset.v; z.i++; render(); });
    $("#q-voltar").onclick = () => { if (z.i === 0) st.tela = "inicio"; else z.i--; render(); };
  }

  function renderResultado() {
    const rec = recomendar(st.quiz.r);
    const prev = Object.assign({}, st, rec);
    const e = estimativa(prev);
    app.innerHTML = `<div class="quiz painel resultado">
      <div class="barra"><i style="width:100%"></i></div>
      <h2>Sua unha ideal ✨</h2>
      <p class="sub">${byId(TECNICAS, rec.tecnica).nome} · ${byId(FORMATOS, rec.formato).nome} · ${byId(COMPRIMENTOS, rec.comprimento).nome}</p>
      <div class="previa" style="margin-bottom:12px">${maoSVG(prev, { pid: "rs" })}</div>
      <ul class="porque">${rec.porque.map(([t, d]) => `<li><b>${t}:</b> ${d}</li>`).join("")}</ul>
      <div class="estimativa" style="margin-top:12px"><div><b>${dinheiro(e.preco)}</b><small>estimativa</small></div><div><b>${horas(e.tempo)}</b><small>duração aprox.</small></div></div>
      <div class="acoes" style="margin-top:14px">
        <button class="btn full" id="r-usar">Gostei! Quero personalizar</button>
        <button class="btn sec full" id="r-refazer">Refazer o quiz</button>
      </div>
    </div>`;
    $("#r-usar").onclick = () => {
      Object.assign(st, { tecnica: rec.tecnica, formato: rec.formato, comprimento: rec.comprimento, servico: rec.servico });
      st.unhas = rec.unhas; st.sel = [0, 1, 2, 3, 4]; st.tela = "montador"; st.passo = 3; render(); scrollTo(0, 0);
    };
    $("#r-refazer").onclick = () => { st.quiz = { i: 0, r: {} }; render(); };
  }

  // ---------- montador ----------
  function renderMontador() {
    const mostraDedos = st.passo === 3 || st.passo === 4;
    app.innerHTML = `<div class="montador">
      <div class="previa-box">
        <div class="previa-wrap">
          <div class="previa" id="previa"></div>
          <div class="zoom-bar" id="zoom-bar" aria-label="Zoom e visualização 3D">
            <button type="button" class="zm-btn ${zm === 1 ? "on" : ""}" data-zm="1">1×</button>
            <button type="button" class="zm-btn ${zm === 2 ? "on" : ""}" data-zm="2">2×</button>
            <button type="button" class="zm-btn ${zm === 3 ? "on" : ""}" data-zm="3">3× Close</button>
            <button type="button" class="zm-btn ${tilt3d ? "on" : ""}" id="btn-3d" title="Inclinação 3D com reflexo">3D</button>
          </div>
          <span class="zoom-dica" id="zoom-dica">Arraste para ver cada unha de perto</span>
        </div>
        <div id="dedos-box"></div>
        <div class="pele-row">${MAOS.length
          ? `Tom de pele: ${MAOS.map((m, i) => `<button class="pele ${maoAtual(st) === m ? "on" : ""}" style="background:${m.pele || "#e8b896"}" data-mao="${i}" aria-label="tom de pele"></button>`).join("")}
             <button class="minha-btn ${MINHA && maoAtual(st) === MINHA ? "on" : ""}" data-minha type="button">${MINHA ? `<img src="${MINHA.foto}" alt="">` : "📷"} Minha mão</button>`
          : "Tom de pele: " + PELES.map(p => `<button class="pele ${st.pele === p ? "on" : ""}" style="background:${p}" data-pele="${p}" aria-label="tom de pele"></button>`).join("")}</div>
        ${MINHA && maoAtual(st) === MINHA ? `<div class="pele-row"><button class="link" data-refazer-minha type="button">Trocar ou ajustar a foto da minha mão</button></div>` : ""}
      </div>
      <div>
        <nav class="passos">${PASSOS.map((p, i) => `<button class="passo ${i === st.passo ? "on" : ""} ${i < st.passo ? "ok" : ""}" data-passo="${i}"><span class="n">${i < st.passo ? "✓" : i + 1}</span>${p}</button>`).join("")}</nav>
        <div class="painel" id="painel"></div>
      </div>
    </div>`;
    renderPrevia();
    $("#dedos-box").innerHTML = mostraDedos ? dedosHTML() : "";
    $$("[data-pele]", app).forEach(b => b.onclick = () => { st.pele = b.dataset.pele; render(); });
    $$("[data-mao]", app).forEach(b => b.onclick = () => { const era = !!MINHA && maoAtual(st) === MINHA; st.mao = +b.dataset.mao; if (era) render(); else { marcarPele(); atualizar(); } });
    $$("[data-minha]", app).forEach(b => b.onclick = () => {
      if (MINHA) { st.mao = "minha"; render(); } else abrirMinhaMao(false);
    });
    $$("[data-refazer-minha]", app).forEach(b => b.onclick = () => abrirMinhaMao(true));
    ligarLuz();
    ligarZoom();
    $$("[data-passo]", app).forEach(b => b.onclick = () => { st.passo = +b.dataset.passo; atualizar(true); });
    bindDedos();
    renderPainel();
  }

  // ============================================================
  //  MINHA MÃO: a cliente usa a foto da própria mão
  // ============================================================
  const DEDOS_NOME = ["Polegar", "Indicador", "Médio", "Anelar", "Mindinho"];
  const PASSO_TXT = ["Toque em um <b>cantinho da cutícula</b>.", "Agora toque no <b>outro cantinho</b> da cutícula.", "Agora toque na <b>pontinha da unha</b>."];
  let MM = null; // foto em ajuste: { foto, largura, altura, pts, img }

  function abrirMinhaMao(ajustar) {
    MM = null;
    if (ajustar) {
      try {
        const d = JSON.parse(localStorage.getItem(CHAVE_MINHA) || "null");
        if (d) MM = { foto: d.foto, largura: d.largura, altura: d.altura, pts: d.pts.map(p => ({ x: p.x, y: p.y })) };
      } catch (e) { MM = null; }
      if (!MM && MINHA) MM = { foto: MINHA.foto, largura: MINHA.largura, altura: MINHA.altura, pts: [] };
    }
    st.tela = "minhamao"; render(); scrollTo(0, 0);
  }
  function sairMinhaMao() { MM = null; st.tela = "montador"; render(); scrollTo(0, 0); }

  function carregarFotoMao(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = rej;
      fr.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const k = Math.min(1, 1400 / Math.max(img.width, img.height));
          const cv = document.createElement("canvas");
          cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          res({ foto: cv.toDataURL("image/jpeg", 0.85), largura: cv.width, altura: cv.height });
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  // desenho da unha com a bolinha piscando onde tocar
  function guiaUnha(k) {
    const pts = [[31, 70], [59, 70], [45, 25]];
    return `<svg viewBox="0 0 90 112" class="guia-unha" aria-hidden="true">
      <path d="M16 112 V42 a29 29 0 0 1 58 0 V112 Z" fill="#e8c1a5"/>
      <path d="M31 70 C31 83 59 83 59 70 L60 36 C59 20 31 20 30 36 Z" fill="#f7e1da" stroke="#c9a091" stroke-width="1.2"/>
      ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.5" class="${i < k ? "ok" : i === k ? "agora" : "falta"}"/>`).join("")}
    </svg>`;
  }

  function renderMinhaMao() {
    if (!MM) {
      app.innerHTML = `<div class="painel minha">
        <h2>Use a foto da sua mão 📷</h2>
        <p class="sub">O design aparece na <b>sua</b> mão, com a sua cor de pele de verdade. A foto fica só no seu celular, não vai para a internet.</p>
        <ul class="dicas">
          <li>✋ Mão aberta, dedos um pouco separados, unhas viradas para a câmera</li>
          <li>🧺 Fundo liso: mesa, parede ou lençol</li>
          <li>💡 Boa luz, sem flash forte</li>
          <li>💅 Unha natural ou com esmalte claro</li>
        </ul>
        <label class="btn full">Tirar ou escolher foto<input type="file" accept="image/*" id="mm-foto" hidden></label>
        <button class="btn ghost full" id="mm-voltar">‹ Voltar</button>
      </div>`;
      $("#mm-foto").onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        carregarFotoMao(f).then(d => { MM = Object.assign(d, { pts: [] }); render(); })
          .catch(() => toast("Não consegui abrir essa foto. Tente outra."));
      };
      $("#mm-voltar").onclick = sairMinhaMao;
      return;
    }
    if (!MM.img) { MM.img = new Image(); MM.img.src = MM.foto; }
    const n = MM.pts.length, pronto = n >= 15;
    const temp = pronto ? montarMinha(MM) : null;
    const base = temp
      ? maoFotoSVG(st, { pid: "mm", mao: temp, inteira: true, attrs: 'class="mm-base"' })
      : `<svg viewBox="0 0 ${MM.largura} ${MM.altura}" class="mm-base"><image href="${MM.foto}" width="${MM.largura}" height="${MM.altura}"/></svg>`;
    const dedo = Math.floor(n / 3), k = n % 3;
    app.innerHTML = `<div class="painel minha">
      <div class="mm-guia">
        ${pronto ? `<div class="mm-ok">✓</div>` : guiaUnha(k)}
        <div>${pronto
          ? `<b>Pronto!</b> Confira as unhas na foto. Se alguma ficou torta, <b>arraste a bolinha</b> para o lugar certo.`
          : `<small>${DEDOS_NOME[dedo]} · unha ${dedo + 1} de 5</small>${PASSO_TXT[k]}<span class="mm-dica">Errou? É só arrastar a bolinha.</span>`}</div>
      </div>
      <div class="mm-area" id="mm-area" style="width:min(100%, calc(68vh * ${f2(MM.largura / MM.altura)}))">
        ${base}
        <svg id="mm-svg" class="mm-toque" viewBox="0 0 ${MM.largura} ${MM.altura}"><g id="mm-pts"></g></svg>
        <canvas id="mm-lupa" class="mm-lupa" width="130" height="130"></canvas>
      </div>
      <div class="acoes mm-acoes">
        ${pronto ? `<button class="btn full" id="mm-usar">Ficou bom, usar minha mão</button>` : ""}
        <div class="mm-linha">
          <button class="btn sec" id="mm-desfazer" ${n ? "" : "disabled"}>↶ Desfazer</button>
          <button class="btn sec" id="mm-trocar">Outra foto</button>
        </div>
        <button class="btn ghost full" id="mm-voltar">‹ Voltar sem salvar</button>
      </div>
    </div>`;
    desenharPontos();
    ligarToques();
    $("#mm-desfazer").onclick = () => { MM.pts.pop(); renderMinhaMao(); };
    $("#mm-trocar").onclick = () => { MM = null; renderMinhaMao(); };
    $("#mm-voltar").onclick = sairMinhaMao;
    const usar = $("#mm-usar"); if (usar) usar.onclick = salvarMinhaMao;
  }

  const escTela = () => { const r = $("#mm-svg").getBoundingClientRect(); return MM.largura / (r.width || 1); };

  function desenharPontos() {
    const g = $("#mm-pts"); if (!g) return;
    const e = escTela(), r = 8 * e, sw = 2.2 * e;
    let h = "";
    for (let i = 0; i < MM.pts.length; i += 3) {
      const [a, b, c] = MM.pts.slice(i, i + 3);
      if (a && b) h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#fff" stroke-width="${sw}" opacity=".9"/>`;
      if (a && b && c) h += `<line x1="${(a.x + b.x) / 2}" y1="${(a.y + b.y) / 2}" x2="${c.x}" y2="${c.y}" stroke="#fff" stroke-width="${sw}" stroke-dasharray="${4 * e} ${3 * e}" opacity=".9"/>`;
    }
    MM.pts.forEach((p, i) => {
      h += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${i % 3 === 2 ? "#7fb6e8" : "#c97b84"}" fill-opacity=".55" stroke="#fff" stroke-width="${sw}"/>`;
      h += `<circle cx="${p.x}" cy="${p.y}" r="${1.6 * e}" fill="#fff"/>`;
    });
    g.innerHTML = h;
  }

  function ligarToques() {
    const sv = $("#mm-svg"), area = $("#mm-area");
    const paraFoto = ev => {
      const r = sv.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(MM.largura, (ev.clientX - r.left) / r.width * MM.largura)),
        y: Math.max(0, Math.min(MM.altura, (ev.clientY - r.top) / r.height * MM.altura))
      };
    };
    let arr = -1;
    sv.onpointerdown = ev => {
      ev.preventDefault();
      const q = paraFoto(ev), raio = 16 * escTela();
      let melhor = -1, d0 = raio;
      MM.pts.forEach((p, i) => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < d0) { d0 = d; melhor = i; } });
      if (melhor < 0) {
        if (MM.pts.length >= 15) return;
        MM.pts.push(q); melhor = MM.pts.length - 1;
      }
      arr = melhor;
      try { sv.setPointerCapture(ev.pointerId); } catch (e) { /* ok */ }
      desenharPontos(); mostrarLupa(ev, MM.pts[arr], area);
    };
    sv.onpointermove = ev => {
      if (arr < 0) return;
      MM.pts[arr] = paraFoto(ev);
      desenharPontos(); mostrarLupa(ev, MM.pts[arr], area);
    };
    sv.onpointerup = sv.onpointercancel = () => {
      if (arr < 0) return;
      arr = -1; $("#mm-lupa").style.display = "none";
      renderMinhaMao();
    };
  }

  // lupa: mostra ampliado o que está embaixo do dedo
  function mostrarLupa(ev, q, area) {
    const cv = $("#mm-lupa"); if (!cv || !MM.img || !MM.img.complete) return;
    const ar = area.getBoundingClientRect(), S = 130, src = S * escTela() / 3;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, S, S);
    g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#fff"; g.fillRect(0, 0, S, S);
    g.drawImage(MM.img, q.x - src / 2, q.y - src / 2, src, src, 0, 0, S, S);
    MM.pts.forEach(p => {
      if (p === q) return;
      const sx = (p.x - q.x) / src * S + S / 2, sy = (p.y - q.y) / src * S + S / 2;
      g.beginPath(); g.arc(sx, sy, 6, 0, Math.PI * 2); g.fillStyle = "rgba(201,123,132,.6)"; g.fill();
    });
    g.strokeStyle = "#c97b84"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(S / 2 - 14, S / 2); g.lineTo(S / 2 - 4, S / 2); g.moveTo(S / 2 + 4, S / 2); g.lineTo(S / 2 + 14, S / 2);
    g.moveTo(S / 2, S / 2 - 14); g.lineTo(S / 2, S / 2 - 4); g.moveTo(S / 2, S / 2 + 4); g.lineTo(S / 2, S / 2 + 14); g.stroke();
    g.restore();
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke();
    let top = ev.clientY - ar.top - S - 46;
    if (top < -ar.top + 4) top = ev.clientY - ar.top + 46;
    const left = Math.max(0, Math.min(ar.width - S, ev.clientX - ar.left - S / 2));
    cv.style.display = "block"; cv.style.left = left + "px"; cv.style.top = top + "px";
  }

  // pega a cor da pele (logo abaixo da cutícula) e do fundo direto da foto
  function amostrarCores() {
    try {
      const k = Math.min(1, 500 / Math.max(MM.largura, MM.altura));
      const cv = document.createElement("canvas");
      cv.width = Math.round(MM.largura * k); cv.height = Math.round(MM.altura * k);
      const g = cv.getContext("2d"); g.drawImage(MM.img, 0, 0, cv.width, cv.height);
      const media = pts => {
        let r = 0, gg = 0, b = 0, c = 0;
        pts.forEach(([x, y]) => {
          const px = Math.round(x * k), py = Math.round(y * k);
          if (px < 2 || py < 2 || px > cv.width - 3 || py > cv.height - 3) return;
          const d = g.getImageData(px - 2, py - 2, 5, 5).data;
          for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; c++; }
        });
        return c ? rgb2hex(r / c, gg / c, b / c) : null;
      };
      const unhas = montarMinha(MM).unhas;
      const pele = media(unhas.map(u => {
        const a = u.a * Math.PI / 180, ly = u.w * 0.85;
        return [u.x - ly * Math.sin(a), u.y + ly * Math.cos(a)];
      }));
      const m = 0.04, W = MM.largura, H = MM.altura;
      const fundo = media([[W * m, H * m], [W * (1 - m), H * m], [W * m, H * (1 - m)], [W * (1 - m), H * (1 - m)]]);
      return { pele, fundo };
    } catch (e) { return {}; }
  }

  function salvarMinhaMao() {
    const cor = amostrarCores();
    const d = {
      foto: MM.foto, largura: MM.largura, altura: MM.altura,
      pts: MM.pts.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) })),
      pele: cor.pele || "#d4a382", fundo: cor.fundo || "#eeeae4"
    };
    let guardou = true;
    try { localStorage.setItem(CHAVE_MINHA, JSON.stringify(d)); } catch (e) { guardou = false; }
    MINHA = montarMinha(d);
    st.mao = "minha"; MM = null; st.tela = "montador"; render(); scrollTo(0, 0);
    toast(guardou ? "Pronto! Agora o design aparece na sua mão 💅" : "Pronto! (a foto vale até fechar o app)");
  }

  // atualiza só a prévia, o painel e os passos (sem refazer a tela toda)
  function atualizar(trocouPasso) {
    salvar();
    if (st.tela !== "montador" || !$("#painel")) return render();
    if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) { /* ok */ }
    const mostraDedos = st.passo === 3 || st.passo === 4;
    renderPrevia();
    $("#dedos-box").innerHTML = mostraDedos ? dedosHTML() : "";
    bindDedos();
    $$(".passo", app).forEach((b, i) => {
      b.classList.toggle("on", i === st.passo); b.classList.toggle("ok", i < st.passo);
      b.querySelector(".n").textContent = i < st.passo ? "✓" : i + 1;
    });
    const p = $("#painel"), y = scrollY;
    renderPainel();
    if (trocouPasso) {
      p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
      const on = $(".passo.on", app); if (on) on.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      const box = $(".previa-box", app);
      if (box && innerWidth < 860) scrollTo({ top: Math.min(scrollY, box.offsetTop - 60), behavior: "smooth" });
    } else scrollTo(0, y);
  }

  function marcarPele() {
    $$("[data-mao]", app).forEach(b => b.classList.toggle("on", maoAtual(st) === MAOS[+b.dataset.mao]));
    const mb = $("[data-minha]", app); if (mb) mb.classList.toggle("on", !!MINHA && maoAtual(st) === MINHA);
  }

  function renderPrevia() {
    const el = $("#previa"); if (!el) return;
    app.dataset.passo = st.passo;
    el.innerHTML = maoSVG(st, { pid: "pv", interativo: st.passo === 3 || st.passo === 4, luzFora: true });
    el.style.background = MAOS.length ? (maoAtual(st).fundo || "") : "";
    if (st.passo === 3 || st.passo === 4)
      $$(".dedo", el).forEach(g => g.onclick = () => { if (!arrastouZoom) selecionarDedo(+g.dataset.i); });
    aplicarLuz();
    aplicarZoom();
  }

  // ---------- luz em movimento + zoom macro vetorial (viewBox nítido) + inclinação 3D ----------
  let lx = 0, ly = 0, alvo = 0, alvoY = 0, rafLuz = 0, sensorPedido = false, balancou = false;
  let zm = 1, focoX = null, focoY = null, tilt3d = true, arrastouZoom = false;
  function baseVB() {
    const palco = $("#previa .palco");
    if (!palco || !palco.dataset.vb) return null;
    return palco.dataset.vb.split(" ").map(Number);
  }
  function alvoDedo(idx) {
    const m = MAOS.length ? maoAtual(st) : null;
    if (!m || !m.unhas) return null;
    const u = m.unhas[idx != null ? idx : 2];
    const comp = byId(COMPRIMENTOS, st.comprimento) || COMPRIMENTOS[1];
    const L = u.b + u.w * (0.15 + (comp.f - 1.15) * 1.1);
    return { x: u.x, y: u.y - L * 0.42 };
  }
  function aplicarZoom() {
    const palco = $("#previa .palco");
    const box = $("#previa");
    const vb = baseVB();
    if (palco && vb) {
      const [bx, by, bw, bh] = vb;
      const nw = bw / zm, nh = bh / zm;
      if (zm <= 1.02) {
        focoX = bx + bw / 2; focoY = by + bh / 2;
      } else {
        if (focoX == null || focoY == null) {
          const p = alvoDedo(st.sel.length === 1 ? st.sel[0] : 2);
          focoX = p ? p.x : bx + bw / 2;
          focoY = p ? p.y : by + bh * 0.28;
        }
        focoX = Math.max(bx + nw / 2, Math.min(bx + bw - nw / 2, focoX));
        focoY = Math.max(by + nh / 2, Math.min(by + bh - nh / 2, focoY));
      }
      const curVB = `${f2(focoX - nw / 2)} ${f2(focoY - nh / 2)} ${f2(nw)} ${f2(nh)}`;
      $$("svg", palco).forEach(s => s.setAttribute("viewBox", curVB));
      const rx = tilt3d ? f2(-ly * (zm > 1 ? 3 : 6.5)) : 0;
      const ry = tilt3d ? f2(lx * (zm > 1 ? 4 : 8.5)) : 0;
      palco.style.transform = tilt3d ? `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg)` : "none";
    }
    if (box) box.classList.toggle("zoomed", zm > 1.05);
    const dica = $("#zoom-dica"); if (dica) dica.classList.toggle("on", zm > 1.05);
    $$("#zoom-bar [data-zm]").forEach(b => b.classList.toggle("on", Math.abs(+b.dataset.zm - zm) < 0.25));
    const b3 = $("#btn-3d"); if (b3) b3.classList.toggle("on", tilt3d);
  }
  function definirZoom(novo, focarUnhas) {
    zm = Math.max(1, Math.min(3.5, novo));
    if (zm <= 1.02) { zm = 1; focoX = null; focoY = null; }
    else if (focarUnhas) {
      const p = alvoDedo(st.sel.length === 1 ? st.sel[0] : 2);
      if (p) { focoX = p.x; focoY = p.y; }
    }
    aplicarZoom();
  }
  function ligarZoom() {
    const el = $("#previa"); if (!el) return;
    $$("#zoom-bar [data-zm]").forEach(b => b.onclick = () => {
      const v = +b.dataset.zm;
      definirZoom(v, v > 1);
    });
    const b3 = $("#btn-3d"); if (b3) b3.onclick = () => { tilt3d = !tilt3d; aplicarZoom(); };
    el.onwheel = e => {
      if (!e.ctrlKey && zm <= 1 && e.deltaY > 0) return;
      e.preventDefault();
      const passo = e.deltaY < 0 ? 0.35 : -0.35;
      const era1 = zm <= 1.02 && passo > 0;
      definirZoom(zm + passo, era1);
    };
    let arr = false, sx = 0, sy = 0, sfx = 0, sfy = 0;
    el.addEventListener("pointerdown", e => {
      arrastouZoom = false;
      if (zm <= 1.02) return;
      arr = true; sx = e.clientX; sy = e.clientY; sfx = focoX || 0; sfy = focoY || 0;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      moverLuz(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      if (!arr) return;
      const vb = baseVB(); if (!vb) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 5) arrastouZoom = true;
      focoX = sfx - (dx / r.width) * (vb[2] / zm);
      focoY = sfy - (dy / r.height) * (vb[3] / zm);
      aplicarZoom();
    });
    el.addEventListener("pointerup", () => { arr = false; setTimeout(() => (arrastouZoom = false), 40); });
    el.addEventListener("pointercancel", () => { arr = false; });
    el.addEventListener("pointerleave", () => { moverLuz(0, 0); });
  }
  function aplicarLuz() {
    $$("#previa .luz").forEach(g => g.setAttribute("transform", `translate(${f2(lx * g.dataset.w * 0.18)} 0)`));
    const t = `translate(${f2(lx * 0.35)} 0)`;
    $$("#shared-defs #chrome, #shared-defs #holo").forEach(gr => gr.setAttribute("gradientTransform", t));
    $$('#previa linearGradient[id$="cat"], #previa radialGradient[id$="cat"]').forEach(gr => gr.setAttribute("gradientTransform", `translate(${f2(lx * 0.22)} 0)`));
    aplicarZoom();
  }
  function moverLuz(vx, vy) {
    alvo = Math.max(-1, Math.min(1, vx));
    if (vy != null) alvoY = Math.max(-1, Math.min(1, vy));
    if (rafLuz) return;
    const passo = () => {
      lx += (alvo - lx) * 0.18;
      ly += (alvoY - ly) * 0.18;
      aplicarLuz();
      rafLuz = (Math.abs(alvo - lx) > 0.005 || Math.abs(alvoY - ly) > 0.005) ? requestAnimationFrame(passo) : 0;
    };
    rafLuz = requestAnimationFrame(passo);
  }
  function ligarLuz() {
    const el = $("#previa"); if (!el) return;
    el.onpointerdown = () => {
      if (sensorPedido) return; sensorPedido = true;
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === "function") D.requestPermission().catch(() => {});
    };
    if (!balancou) { // balança a luz uma vez para a cliente perceber o efeito 3D
      balancou = true;
      const t0 = performance.now();
      const anima = now => {
        const k = (now - t0) / 1800;
        if (k >= 1 || !$("#previa")) { moverLuz(0, 0); return; }
        lx = alvo = Math.sin(k * Math.PI * 2) * 0.8; aplicarLuz();
        requestAnimationFrame(anima);
      };
      requestAnimationFrame(anima);
    }
  }
  window.addEventListener("deviceorientation", e => {
    if (e.gamma == null || !$("#previa")) return;
    moverLuz(e.gamma / 25);
  });

  function dedosHTML() {
    const todasSel = st.sel.length === 5;
    return `<div class="dedos"><span class="dedos-label">Toque na unha ou escolha abaixo qual você está pintando:</span>
      <button class="chip ${todasSel ? "on" : ""}" data-dedo="todas">Todas</button>
      ${DEDOS.map((d, i) => `<button class="chip ${!todasSel && st.sel.includes(i) ? "on" : ""}" data-dedo="${i}">${d}</button>`).join("")}</div>`;
  }
  function bindDedos() {
    $$("[data-dedo]", app).forEach(b => b.onclick = () => {
      if (b.dataset.dedo === "todas") { st.sel = [0, 1, 2, 3, 4]; if (zm > 1) { const p = alvoDedo(2); if (p) { focoX = p.x; focoY = p.y; } } }
      else {
        const idx = +b.dataset.dedo;
        selecionarDedo(idx, true);
        if (zm > 1) { const p = alvoDedo(st.sel.length === 1 ? st.sel[0] : idx); if (p) { focoX = p.x; focoY = p.y; } }
      }
      atualizar();
    });
  }
  function selecionarDedo(i, semRender) {
    if (st.sel.length === 5) st.sel = [i];
    else if (st.sel.includes(i)) { st.sel = st.sel.filter(x => x !== i); if (!st.sel.length) st.sel = [0, 1, 2, 3, 4]; }
    else st.sel = st.sel.concat(i).sort();
    if (!semRender) atualizar();
  }
  const atual = () => st.unhas[st.sel[0]];
  function setUnhas(patch) { st.sel.forEach(i => Object.assign(st.unhas[i], patch)); }

  function nav(proxTxt = "Próximo ›") {
    return `<div class="nav">
      <button class="btn ghost" data-nav="-1">‹ ${st.passo === 0 ? "Início" : "Voltar"}</button>
      ${st.passo < PASSOS.length - 1 ? `<button class="btn" data-nav="1">${proxTxt}</button>` : ""}
    </div>`;
  }
  function avisosHTML() { return avisos(st).map(a => `<div class="aviso">⚠️ <span>${a}</span></div>`).join(""); }

  function renderPainel() {
    const p = $("#painel");
    const fn = [painelTecnica, painelFormato, painelComprimento, painelCor, painelDecoracao, painelEnviar][st.passo];
    p.innerHTML = fn();
    $$("[data-nav]", p).forEach(b => b.onclick = () => {
      const d = +b.dataset.nav;
      if (st.passo === 0 && d < 0) { st.tela = "inicio"; render(); scrollTo(0, 0); return; }
      st.passo += d; atualizar(true);
    });
    bindPainel(p);
  }

  function painelTecnica() {
    return `<h2>Qual técnica?</h2><p class="sub">Não sabe a diferença? Leia a descrição de cada uma, ou faça o quiz na tela inicial.</p>
      <div class="seg">${SERVICOS.map(s => `<button class="${st.servico === s.id ? "on" : ""}" data-servico="${s.id}">${s.nome}</button>`).join("")}</div>
      <div class="opcoes lista">${TECNICAS.map(t => `<button class="op ${st.tecnica === t.id ? "on" : ""}" data-tecnica="${t.id}">
        <b>${t.nome}${t.alonga ? `<span class="tag">alonga</span>` : `<span class="tag cinza">unha natural</span>`}</b>
        <small>${t.desc}</small>
        <span class="preco">a partir de ${dinheiro(CFG.tecnicas[t.id].preco)} · ~${horas(CFG.tecnicas[t.id].tempo)}</span></button>`).join("")}</div>
      ${avisosHTML()}${nav()}`;
  }

  function painelFormato() {
    const n = unha({ cor: "#f1cfc4" });
    return `<h2>Qual formato?</h2><p class="sub">O formato muda totalmente o visual da mão.</p>
      <div class="opcoes">${FORMATOS.map(f => `<button class="op ${st.formato === f.id ? "on" : ""}" data-formato="${f.id}">
        ${miniUnha(n, f.id, 1.6, "fm" + f.id)}<b>${f.nome}</b><small>${f.dica}</small></button>`).join("")}</div>
      ${avisosHTML()}${nav()}`;
  }

  function painelComprimento() {
    const tec = byId(TECNICAS, st.tecnica);
    const n = unha({ cor: "#f1cfc4" });
    return `<h2>Qual comprimento?</h2><p class="sub">Medido a partir da ponta do dedo.</p>
      <div class="opcoes">${COMPRIMENTOS.map(c => {
        const bloq = !tec.alonga && (c.id === "longo" || c.id === "extra");
        const ex = CFG.comprimentos[c.id].preco;
        return `<button class="op ${st.comprimento === c.id ? "on" : ""}" data-comprimento="${c.id}" ${bloq ? "disabled" : ""}>
          ${miniUnha(n, st.formato, c.f, "cp" + c.id, 2.45)}<b>${c.nome}</b><small>${bloq ? "Precisa de alongamento" : c.dica}</small>
          ${ex ? `<span class="preco">+ ${dinheiro(ex)}</span>` : ""}</button>`;
      }).join("")}</div>
      ${!tec.alonga ? `<div class="dica">💡 ${tec.nome} é feito na sua unha natural. Para longo ou extra longo, volte e escolha um alongamento (fibra, gel, acrílico ou polygel).</div>` : ""}
      ${avisosHTML()}${nav()}`;
  }

  function painelCor() {
    const u = atual();
    const quem = st.sel.length === 5 ? "todas as unhas" : st.sel.map(i => DEDOS[i].toLowerCase()).join(", ");
    return `<h2>Cor e acabamento</h2><p class="sub">Pintando: <b>${quem}</b></p>
      <div class="atalhos">
        <button class="chip" data-atalho="anelar">✨ Unha de destaque no anelar</button>
        <button class="chip" data-atalho="copiar">Copiar para todas</button>
      </div>
      ${PALETAS.map(p => `<div class="grupo-cor"><small>${p.nome}</small><div class="cores">
        ${p.cores.map(([h, nm]) => `<button class="cor ${u.cor === h ? "on" : ""}" style="background:${h}" data-cor="${h}" title="${nm}" aria-label="${nm}"></button>`).join("")}
      </div></div>`).join("")}
      <div class="grupo-cor"><small>Outra cor</small><div class="cores">
        <label class="cor cor-custom ${NOME_COR[u.cor] ? "" : "on"}" title="Escolher outra cor"><input type="color" id="cor-livre" value="${u.cor}"></label>
      </div></div>
      <h3>Acabamento</h3>
      <div class="opcoes">${ACABAMENTOS.map(a => {
        const ex = CFG.acabamentos[a.id].preco;
        return `<button class="op ${u.acabamento === a.id ? "on" : ""}" data-acabamento="${a.id}">
          ${miniUnha(Object.assign({}, u, { acabamento: a.id, design: "nenhum", pedrarias: false }), "amendoado", 1.6, "ac" + a.id)}
          <b>${a.nome}</b>${ex ? `<span class="preco">+ ${dinheiro(ex)}/unha</span>` : ""}</button>`;
      }).join("")}</div>
      ${avisosHTML()}${nav()}`;
  }

  function painelDecoracao() {
    const u = atual();
    const quem = st.sel.length === 5 ? "todas as unhas" : st.sel.map(i => DEDOS[i].toLowerCase()).join(", ");
    const cores2 = ["#ffffff", "#f6f1e9", "#1d1a1c", "#c9a24a", "#c0c0c8", "#d7a08f", "#e58aa5", "#b3141f", "#f7c6d0", "#9fc5e8", "#c9b3e6", "#b7d7b0"];
    return `<h2>Decoração</h2><p class="sub">Decorando: <b>${quem}</b></p>
      <div class="atalhos">
        <button class="chip" data-atalho="anelar">✨ Só no anelar</button>
        <button class="chip" data-atalho="anelar-ind">Anelar + indicador</button>
        <button class="chip" data-atalho="copiar">Copiar para todas</button>
      </div>
      <div class="opcoes">${DECORACOES.map(d => {
        const ex = CFG.decoracoes[d.id].preco;
        return `<button class="op ${u.design === d.id ? "on" : ""}" data-design="${d.id}">
          ${miniUnha(Object.assign({}, u, { design: d.id, pedrarias: false, cor2: d.id === "nenhum" ? u.cor2 : (u.cor2 === u.cor ? "#ffffff" : u.cor2) }), "amendoado", 1.6, "dc" + d.id)}
          <b>${d.nome}</b>${ex ? `<span class="preco">+ ${dinheiro(ex)}/unha</span>` : ""}</button>`;
      }).join("")}</div>
      ${u.design !== "nenhum" ? `<h3>Cor da decoração</h3><div class="cores">
        ${cores2.map(h => `<button class="cor ${u.cor2 === h ? "on" : ""}" style="background:${h}" data-cor2="${h}" aria-label="${nomeCor(h)}"></button>`).join("")}
        <label class="cor cor-custom" title="Outra cor"><input type="color" id="cor2-livre" value="${u.cor2}"></label></div>` : ""}
      <h3>Extras</h3>
      <button class="toggle ${u.pedrarias ? "on" : ""}" data-pedrarias><span><b>Pedrarias (strass)</b><br><small style="color:var(--ink-2)">Pedrinhas perto da cutícula · + ${dinheiro(CFG.pedrarias.preco)}/unha</small></span><span class="sw"></span></button>
      ${avisosHTML()}${nav("Ver resumo ›")}`;
  }

  // agrupa unhas iguais para o resumo
  function gruposUnhas() {
    const g = [];
    st.unhas.forEach((u, i) => {
      const k = JSON.stringify(u);
      const ex = g.find(x => x.k === k);
      ex ? ex.dedos.push(DEDOS[i]) : g.push({ k, u, dedos: [DEDOS[i]] });
    });
    return g.map(({ u, dedos }) => {
      let t = nomeCor(u.cor) + " · " + byId(ACABAMENTOS, u.acabamento).nome;
      if (u.design !== "nenhum") t += " · " + byId(DECORACOES, u.design).nome + " (" + nomeCor(u.cor2) + ")";
      if (u.pedrarias) t += " · pedrarias";
      return { dedos: dedos.length === 5 ? "Todas as unhas" : dedos.join(", "), t };
    });
  }


  // ============================================================
  //  AGENDAR (dia, horário, sinal Pix)
  // ============================================================
  const AGD = window.AGENDA;
  const agendaLigada = () => !!(AGD && AGD.ativa());
  const HORAS_CACHE = {};
  let contadorT = 0;
  const soDigitos = v => String(v || "").replace(/\D/g, "");
  const zapCliente = v => { const d = soDigitos(v); return d.length === 10 || d.length === 11 ? "55" + d : d; };
  const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const quandoTxt = (iso, hora) => `${DIAS_LONGOS[new Date(iso + "T12:00:00").getDay()]}, ${AGD.dataBR(iso)} às ${hora}`;
  // "só agendar": a cliente escolhe só o serviço e a técnica, sem montar o design
  const direto = () => st.tela === "agendar";
  function estimativaBase(s) {
    const t = CFG.tecnicas[s.tecnica], sv = CFG.servicos[s.servico];
    return { preco: t.preco * sv.fator + sv.add, tempo: t.tempo * sv.tFator + sv.tAdd };
  }
  const estAtual = () => direto() ? estimativaBase(st) : estimativa(st);
  const duracaoAg = () => AGD.arredondaDur(estAtual().tempo);

  function renderAgendarDireto() {
    const e = estimativaBase(st);
    const tec = byId(TECNICAS, st.tecnica);
    const avisoManut = !tec.alonga && st.servico === "manutencao" && st.tecnica !== "banho_gel"
      ? `<div class="aviso">⚠️ <span>Manutenção é para alongamento ou banho de gel. Para esmaltação, escolha "Aplicação nova".</span></div>` : "";
    app.innerHTML = `<div class="painel ag-direto">
      <button class="btn ghost ag-voltar" id="ag-voltar">‹ Início</button>
      <h2>Agendar horário</h2>
      <p class="sub">Sem montar a unha: escolha o serviço e o horário. O desenho você combina com a profissional no salão.</p>
      <h3 class="ag-tit">💅 Serviço</h3>
      <div class="seg">${SERVICOS.map(s => `<button class="${st.servico === s.id ? "on" : ""}" data-servico="${s.id}">${s.nome}</button>`).join("")}</div>
      <div class="opcoes lista">${TECNICAS.map(t => `<button class="op ${st.tecnica === t.id ? "on" : ""}" data-tecnica="${t.id}">
        <b>${t.nome}${t.alonga ? `<span class="tag">alonga</span>` : `<span class="tag cinza">unha natural</span>`}</b>
        <span class="preco">a partir de ${dinheiro(CFG.tecnicas[t.id].preco)} · ~${horas(CFG.tecnicas[t.id].tempo)}</span></button>`).join("")}</div>
      ${avisoManut}
      <div class="estimativa"><div><b>${dinheiro(e.preco)}</b><small>a partir de</small></div><div><b>${horas(e.tempo)}</b><small>duração aprox.</small></div></div>
      <p class="obs-preco">Decoração, pedrarias e comprimento extra são combinados no salão e somados ao valor.</p>
      ${painelAgendar()}
      <button class="btn ghost full" id="ag-montar">Prefiro montar minha unha antes →</button>
    </div>`;
    $("#ag-voltar").onclick = () => { st.tela = "inicio"; render(); scrollTo(0, 0); };
    $("#ag-montar").onclick = () => { st.tela = "montador"; st.passo = 0; render(); scrollTo(0, 0); };
    bindPainel(app);
  }

  // ---------- regras do agendamento (termos de uso) ----------
  // modelo com base no Código de Defesa do Consumidor (Lei 8.078/90),
  // Código Civil (arras, arts. 417 a 420) e LGPD (Lei 13.709/2018)
  const TERMOS_VERSAO = "1";
  const regraNum = (k, d) => { const v = Number(AGD && AGD.cfg[k]); return isFinite(v) && AGD.cfg[k] !== undefined && AGD.cfg[k] !== "" ? v : d; };
  const horasCanc = () => regraNum("horasCancelamento", 24);
  const tolerancia = () => regraNum("toleranciaAtraso", 15);
  function regrasResumo() {
    const h = horasCanc(), t = tolerancia(), s = AGD.cfg.sinalPercentual;
    return [
      `O horário só fica garantido depois do <b>sinal de ${s}%</b> no Pix. O sinal é descontado do valor do serviço.`,
      `Cancelou ou remarcou <b>até ${h} horas antes</b>? O sinal é devolvido ou vai para o novo horário.`,
      `Cancelou com <b>menos de ${h} horas</b> ou não veio? O sinal fica com o salão pelo horário reservado.`,
      t ? `Tolerância de <b>${t} minutos</b> de atraso.` : ""
    ].filter(Boolean);
  }
  function regrasCompletasHTML() {
    const h = horasCanc(), t = tolerancia(), s = AGD.cfg.sinalPercentual, min = AGD.cfg.minutosParaPagar, n = esc(CFG.nome);
    const extras = String(AGD.cfg.regrasExtras || "").split(/\n+/).map(x => x.trim()).filter(Boolean);
    return `<h2>Regras do agendamento</h2>
      <p class="sub">${n}${CFG.cidade ? " · " + esc(CFG.cidade) : ""} · versão ${TERMOS_VERSAO}</p>
      <h3>1. Como o horário é garantido</h3>
      <p>Ao escolher o dia e a hora, o horário fica guardado por ${min} minutos. Ele só é confirmado depois do pagamento do <b>sinal de ${s}%</b> do valor, por Pix. Sem o pagamento nesse prazo, o horário volta a ficar livre.</p>
      <p>O sinal é parte do pagamento: ele é descontado do valor do serviço no dia do atendimento (Código Civil, art. 417).</p>
      <h3>2. Valor do serviço</h3>
      <p>O valor mostrado no app é uma estimativa. A profissional confirma o preço final antes de começar, depois de avaliar as unhas (Código de Defesa do Consumidor, art. 40). Se você não concordar com o valor final antes do início do serviço, pode desistir e recebe o sinal de volta.</p>
      <h3>3. Cancelamento e remarcação por você</h3>
      <ul><li><b>Até ${h} horas antes do horário:</b> você recebe o sinal de volta, ou ele passa para um novo horário, como preferir.</li>
        <li><b>Com menos de ${h} horas, ou se não comparecer sem avisar:</b> o sinal fica com o salão, para compensar o horário que ficou reservado e não pôde ser oferecido a outra cliente (Código Civil, arts. 418 e 420).</li></ul>
      <p>Para cancelar, use <b>"Desmarcar meu horário"</b> no menu do app, com o código do agendamento e o seu WhatsApp. O app mostra antes se o sinal volta. Para remarcar, fale com o salão pelo WhatsApp. Quando o sinal volta, o salão devolve por Pix para a mesma conta que pagou.</p>
      ${t ? `<h3>4. Atrasos</h3><p>A tolerância é de <b>${t} minutos</b>. Depois disso, o atendimento pode ser reduzido para não atrasar a próxima cliente, ou remarcado. Se não houver tempo para fazer o serviço, conta como falta (item 3).</p>` : ""}
      <h3>${t ? 5 : 4}. Cancelamento pelo salão</h3>
      <p>Se o salão precisar cancelar ou mudar o seu horário, você escolhe: receber o sinal de volta integralmente ou remarcar sem custo.</p>
      <h3>${t ? 6 : 5}. Saúde e segurança</h3>
      <p>Avise nas observações se tiver alergia ou sensibilidade a algum produto. Se as unhas ou a pele estiverem com ferida, inflamação ou micose, a profissional pode não fazer o procedimento para proteger a sua saúde. Nesse caso, o horário é remarcado sem perder o sinal.</p>
      <h3>${t ? 7 : 6}. Seus dados (LGPD)</h3>
      <p>Pedimos nome, WhatsApp e, se quiser, e-mail, só para fazer o agendamento e falar com você sobre ele (Lei 13.709/2018). Esses dados ficam guardados na agenda do salão, não são vendidos nem passados para outras empresas. O desenho da unha e as fotos ficam no seu aparelho e só vão para o salão se você mandar pelo WhatsApp. Você pode pedir para ver, corrigir ou apagar os seus dados pelo WhatsApp do salão.</p>
      ${extras.length ? `<h3>${t ? 8 : 7}. Regras do ${n}</h3><ul>${extras.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <p class="leve">Ao marcar "Li e aceito", você concorda com estas regras. Os seus direitos como consumidora continuam valendo.</p>`;
  }
  function abrirRegras() {
    let m = $("#regras-modal");
    if (!m) { m = document.createElement("div"); m.id = "regras-modal"; m.className = "modal-fundo"; document.body.appendChild(m); }
    m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Regras do agendamento"><button class="g-fechar modal-x" aria-label="Fechar">×</button>
      <div class="modal-corpo termos">${regrasCompletasHTML()}</div>
      <button class="btn full" id="regras-ok">Entendi</button></div>`;
    document.body.classList.add("modal-aberto");
    const fechar = () => { m.remove(); document.body.classList.remove("modal-aberto"); };
    m.onclick = e => { if (e.target === m || e.target.closest(".modal-x") || e.target.id === "regras-ok") fechar(); };
  }
  function regrasBoxHTML() {
    return `<div class="regras-box"><b>Regras do agendamento</b>
      <ul>${regrasResumo().map(x => `<li>${x}</li>`).join("")}</ul>
      <button type="button" class="link" id="ver-regras">Ler as regras completas</button>
      <label class="aceite"><input type="checkbox" id="f-aceite" ${st.cliente.aceite === TERMOS_VERSAO ? "checked" : ""}><span>Li e aceito as regras do agendamento</span></label></div>`;
  }

  // ---------- meus agendamentos (ficam guardados no celular da cliente) ----------
  const CH_MEUS = "meus-agendamentos";
  const lerMeus = () => { try { const l = JSON.parse(localStorage.getItem(CH_MEUS) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const gravarMeus = l => { try { localStorage.setItem(CH_MEUS, JSON.stringify(l.slice(-60))); } catch (e) { /* cheio */ } };
  function guardarMeu(it) { const l = lerMeus().filter(x => x.id !== it.id); l.push(it); gravarMeus(l); }
  function atualizarMeu(id, patch) { const l = lerMeus(), it = l.find(x => String(x.id).toUpperCase() === String(id).toUpperCase()); if (it) { Object.assign(it, patch); gravarMeus(l); } }
  const inicioMs = it => new Date(it.data + "T" + it.hora + ":00").getTime();
  const ativoMeu = it => it.status === "confirmado" || (it.status === "aguardando_sinal" && (it.pago || !it.expira || it.expira > Date.now()));
  const meusProximos = () => lerMeus().filter(it => ativoMeu(it) && inicioMs(it) > Date.now()).sort((a, b) => inicioMs(a) - inicioMs(b));
  // reserva feita antes desta tela existir: entra no histórico
  (function () { const r = st.ag && st.ag.reserva; if (r && r.id && !lerMeus().some(x => x.id === r.id)) guardarMeu({ id: r.id, data: r.data, hora: r.hora, sinal: r.sinal, valor: r.valor || 0, zap: zapCliente(st.cliente.zap), servico: "", status: "aguardando_sinal", expira: r.expira, pago: !!r.pago, criado: Date.now() }); })();

  function abrirMeus() { DM = null; st.tela = "meus"; render(); scrollTo(0, 0); sincronizarMeus(); }
  let sincT = 0;
  async function sincronizarMeus() {
    const l = lerMeus(); if (!l.length) return;
    const porZap = {}; l.forEach(it => { if (it.zap) (porZap[it.zap] = porZap[it.zap] || []).push(it.id); });
    try {
      for (const z of Object.keys(porZap)) {
        const itens = await AGD.status(porZap[z], z);
        itens.forEach(s => { const pt = { status: s.status, devolucao: s.devolucao || "" }; if (s.data) pt.data = s.data; if (s.hora) pt.hora = s.hora; atualizarMeu(s.id, pt); });
      }
      sincT = Date.now();
      if (st.tela === "meus") renderMeus();
    } catch (e) { /* sem internet: mostra o que tem guardado */ }
  }
  function seloMeu(it) {
    const s = it.status;
    if (s === "confirmado") return ["ok", "✅ Confirmado"];
    if (s === "aguardando_sinal" && ativoMeu(it)) return ["esp", it.pago ? "⏳ O salão vai conferir o sinal" : "⏳ Falta pagar o sinal"];
    if (s === "cancelado_cliente") return ["off", "Desmarcado por você"];
    if (s === "cancelado") return ["off", "Cancelado pelo salão"];
    return ["off", "Não confirmado (o sinal não foi pago)"];
  }
  function cardMeu(it, futuro) {
    const [cl, txt] = seloMeu(it);
    const dev = it.devolucao === "pendente" ? "💸 Sinal: o salão vai devolver" : it.devolucao === "feita" ? "✔️ Sinal devolvido" : "";
    return `<div class="meu ${cl === "off" ? "apagado" : ""}">
      <div class="meu-top"><b>${esc(quandoTxt(it.data, it.hora))}</b><span class="meu-selo ${cl}">${txt}</span></div>
      <small>${esc(it.servico || "Agendamento")}${it.sinal ? ` · sinal ${dinheiro(it.sinal)}` : ""} · código <b>${esc(it.id)}</b></small>
      ${dev ? `<small class="meu-dev">${dev}</small>` : ""}
      ${futuro ? `<div class="meu-botoes"><button class="btn sec" data-meu-desm="${esc(it.id)}">Desmarcar</button><button class="btn ghost" data-meu-zap="${esc(it.id)}">Falar com o salão</button></div>` : ""}
    </div>`;
  }
  function renderMeus() {
    const l = lerMeus(), agora = Date.now();
    const prox = meusProximos(), ids = new Set(prox.map(x => x.id));
    const hist = l.filter(it => !ids.has(it.id)).sort((a, b) => inicioMs(b) - inicioMs(a));
    app.innerHTML = `<div class="painel ag-direto meus">
      <button class="btn ghost ag-voltar" id="meus-voltar">‹ Início</button>
      <h2>Meus agendamentos</h2>
      ${!l.length ? `<p class="sub">Você ainda não tem agendamentos neste celular.</p>
        <button class="btn full" id="meus-agendar">Agendar horário</button>` : `
        <h3 class="ag-tit">Próximos</h3>
        ${prox.length ? prox.map(it => cardMeu(it, true)).join("") : `<p class="sub">Nenhum horário marcado. <button class="link" id="meus-agendar">Agendar agora</button></p>`}
        ${hist.length ? `<h3 class="ag-tit">Histórico</h3>${hist.map(it => cardMeu(it, false)).join("")}` : ""}
        <p class="obs-preco">${sincT ? "Atualizado agora." : "Atualizando…"} Se o salão confirmar ou cancelar, aparece aqui.</p>`}
      <p class="obs-preco">Agendou em outro celular? <button class="link" id="meus-codigo">Desmarcar pelo código</button></p>
    </div>`;
    const on = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
    on("#meus-voltar", () => { st.tela = "inicio"; render(); scrollTo(0, 0); });
    on("#meus-agendar", () => { st.tela = "agendar"; render(); scrollTo(0, 0); });
    on("#meus-codigo", () => { DM = { id: "", zap: st.cliente.zap || "", previa: null, feito: null, deMeus: true }; st.tela = "desmarcar"; render(); scrollTo(0, 0); });
    $$("[data-meu-desm]", app).forEach(b => b.onclick = async () => {
      const it = l.find(x => x.id === b.dataset.meuDesm);
      b.disabled = true; b.textContent = "Abrindo…";
      DM = { id: it.id, zap: it.zap || st.cliente.zap || "", previa: null, feito: null, deMeus: true };
      try { DM.previa = await AGD.desmarcar(DM.id, zapCliente(DM.zap), false); }
      catch (e) { toast(e.message || "Não deu certo. Tente de novo."); b.disabled = false; b.textContent = "Desmarcar"; sincronizarMeus(); return; }
      st.tela = "desmarcar"; render(); scrollTo(0, 0);
    });
    $$("[data-meu-zap]", app).forEach(b => b.onclick = () => {
      const it = l.find(x => x.id === b.dataset.meuZap);
      const t = `Olá! Tenho um horário marcado pelo app: ${quandoTxt(it.data, it.hora)} · código ${it.id}.`;
      window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(t)}`, "_blank");
    });
  }

  // ---------- a cliente desmarca o horário ----------
  let DM = null; // { id, zap, previa, feito, carregando }
  function abrirDesmarcar() {
    const r = st.ag && st.ag.reserva;
    DM = { id: r && r.id ? r.id : "", zap: st.cliente.zap || "", previa: null, feito: null };
    st.tela = "desmarcar"; render(); scrollTo(0, 0);
  }
  function renderDesmarcar() {
    if (!DM) DM = { id: "", zap: st.cliente.zap || "", previa: null, feito: null };
    const fim = DM.feito, pv = DM.previa;
    const quando = r => quandoTxt(r.data, r.hora);
    let corpo;
    if (fim) {
      const r = fim.reserva;
      corpo = `<div class="sinal-box ok"><h3>Horário desmarcado ✅</h3>
        <p>${esc(quando(r))} ficou livre.</p>
        ${r.sinal > 0 ? (fim.devolve
          ? `<p>Você vai receber o sinal de <b>${dinheiro(r.sinal)}</b> de volta, por Pix, na mesma conta que pagou. O salão já foi avisado.</p>`
          : `<p class="sub">Como faltavam menos de ${fim.limite} horas, o sinal de ${dinheiro(r.sinal)} fica com o salão, como nas regras do agendamento.</p>`) : ""}
        <button class="btn zap full" id="dm-zap">Avisar o salão no WhatsApp</button>
        <button class="btn ghost full" id="dm-inicio">${DM.deMeus ? "Voltar aos meus agendamentos" : "Voltar ao início"}</button></div>`;
    } else if (pv) {
      const r = pv.reserva, aguardando = r.status === "aguardando_sinal";
      corpo = `<div class="resumo"><div class="resumo-linha"><span>Horário</span><span>${esc(quando(r))}</span></div>
          <div class="resumo-linha"><span>Serviço</span><span>${esc(String(r.servico).split(" · ").slice(0, 2).join(" · "))}</span></div>
          <div class="resumo-linha"><span>Código</span><span>${esc(r.id)}</span></div></div>
        ${r.sinal > 0 ? (pv.devolve
          ? `<div class="dm-aviso ok">✅ Faltam <b>${pv.horasFaltam} horas</b>. Você recebe o sinal de <b>${dinheiro(r.sinal)}</b> de volta${aguardando ? " (se já tiver pago)" : ""}.</div>`
          : `<div class="dm-aviso">⚠️ Faltam menos de <b>${pv.limite} horas</b>. Pelas regras que você aceitou, o sinal de <b>${dinheiro(r.sinal)}</b> fica com o salão${aguardando ? " (se já tiver pago)" : ""}.<br><small>Se quiser só mudar o dia, fale com o salão pelo WhatsApp antes de desmarcar.</small></div>`) : ""}
        <div class="acoes">
          <button class="btn full dm-sim" id="dm-confirmar">Sim, desmarcar meu horário</button>
          <button class="btn ghost full" id="dm-manter">Não, manter o horário</button>
        </div>`;
    } else {
      corpo = `<p class="sub">Coloque o código que apareceu quando você agendou (ele também está na mensagem que você mandou no WhatsApp).</p>
        <label class="campo"><span>Código do agendamento</span><input id="dm-id" value="${esc(DM.id)}" placeholder="Ex.: A1B2C3" autocapitalize="characters" autocomplete="off" maxlength="12"></label>
        <label class="campo"><span>WhatsApp usado no agendamento</span><input id="dm-zap" type="tel" inputmode="tel" value="${esc(DM.zap)}" placeholder="(69) 99999-9999"></label>
        <div class="acoes"><button class="btn full" id="dm-ver">Continuar</button></div>`;
    }
    app.innerHTML = `<div class="painel ag-direto">
      <button class="btn ghost ag-voltar" id="dm-voltar">‹ ${DM.deMeus ? "Meus agendamentos" : "Início"}</button>
      <h2>Desmarcar meu horário</h2>
      ${corpo}
      ${fim ? "" : `<p class="obs-preco">Se você desmarcar com ${horasCanc()} horas ou mais de antecedência, o sinal volta. <button class="link" id="dm-regras">Ver as regras</button></p>`}
    </div>`;
    const ir = () => { DM = null; st.tela = "inicio"; render(); scrollTo(0, 0); };
    const on = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
    on("#dm-voltar", DM.deMeus ? abrirMeus : ir); on("#dm-inicio", DM.deMeus ? abrirMeus : ir); on("#dm-regras", abrirRegras);
    on("#dm-manter", () => { DM.previa = null; render(); });
    on("#dm-ver", async b => {
      const bt = $("#dm-ver");
      DM.id = $("#dm-id").value.trim().toUpperCase(); DM.zap = $("#dm-zap").value;
      if (!DM.id) return toast("Coloque o código do agendamento");
      const zap = zapCliente(DM.zap); if (zap.length < 12) return toast("Confira o WhatsApp com DDD");
      bt.disabled = true; bt.textContent = "Procurando…";
      try { DM.previa = await AGD.desmarcar(DM.id, zap, false); render(); }
      catch (e) { toast(e.message || "Não deu certo. Tente de novo."); bt.disabled = false; bt.textContent = "Continuar"; }
    });
    on("#dm-confirmar", async () => {
      const bt = $("#dm-confirmar"); bt.disabled = true; bt.textContent = "Desmarcando…";
      try {
        DM.feito = await AGD.desmarcar(DM.id, zapCliente(DM.zap), true); DM.previa = null;
        atualizarMeu(DM.id, { status: "cancelado_cliente", devolucao: DM.feito.devolve ? "pendente" : "nao" });
        const r = st.ag && st.ag.reserva;
        if (r && String(r.id).toUpperCase() === DM.id) st.ag = { data: "", hora: "", reserva: null };
        Object.keys(HORAS_CACHE).forEach(k => delete HORAS_CACHE[k]);
        salvarJa(); render(); scrollTo(0, 0);
      } catch (e) { toast(e.message || "Não deu certo. Tente de novo."); bt.disabled = false; bt.textContent = "Sim, desmarcar meu horário"; }
    });
    on("#dm-zap", () => {
      const f = DM.feito, r = f.reserva;
      const L = [`Olá! Desmarquei meu horário pelo app.`, `*Nome:* ${r.nome}`, `*Horário:* ${quando(r)}`, `*Código:* ${r.id}`];
      if (r.sinal > 0) L.push(f.devolve ? `Desmarquei com mais de ${f.limite}h de antecedência. Fico no aguardo da devolução do sinal de ${dinheiro(r.sinal)} 🙏` : `Sei que o sinal de ${dinheiro(r.sinal)} fica com o salão, como nas regras.`);
      window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(L.join("\n"))}`, "_blank");
    });
  }

  function reservaValida() {
    const r = st.ag && st.ag.reserva;
    return r && (r.pago || r.expira > Date.now()) ? r : null;
  }

  function painelAgendar() {
    const e = estAtual(), c = st.cliente, ag = st.ag;
    const r = ag.reserva;
    if (r) return painelSinal(r, e);
    const dias = AGD.diasAbertos();
    const sinal = AGD.sinal(e.preco);
    return `<h3 class="ag-tit">📅 Escolha o dia</h3>
      <div class="dias" id="dias">${dias.map(d => `<button class="dia ${ag.data === d.iso ? "on" : ""}" data-dia="${d.iso}"><small>${d.sem}</small><b>${d.dia}</b><small>${d.mes}</small></button>`).join("")}</div>
      <h3 class="ag-tit">🕐 Horário <small>(duração aprox. ${horas(duracaoAg())})</small></h3>
      <div class="horas" id="horas">${ag.data ? `<p class="sub">Carregando horários…</p>` : `<p class="sub">Escolha um dia acima para ver os horários livres.</p>`}</div>
      <label class="campo"><span>Seu nome *</span><input id="f-nome" value="${esc(c.nome)}" placeholder="Como podemos te chamar?" autocomplete="name"></label>
      <label class="campo"><span>Seu WhatsApp *</span><input id="f-zap" type="tel" inputmode="tel" value="${esc(c.zap || "")}" placeholder="(69) 99999-9999" autocomplete="tel"></label>
      <label class="campo"><span>E-mail <small class="leve">(para receber a confirmação)</small></span><input id="f-email" type="email" inputmode="email" value="${esc(c.email || "")}" placeholder="opcional" autocomplete="email"></label>
      <label class="campo"><span>Observações</span><textarea id="f-obs" placeholder="${direto() ? "Ex.: quero francesinha, tenho alergia a…" : "Ex.: tenho alergia a…, quero a francesinha bem fininha…"}">${esc(c.obs)}</textarea></label>
      ${fotoRefHTML()}
      ${regrasBoxHTML()}
      <div class="sinal-info">💳 Para garantir o horário é cobrado um <b>sinal de ${AGD.cfg.sinalPercentual}%</b>: <b>${dinheiro(sinal)}</b>. O restante você paga no salão.</div>
      <div class="acoes">
        <button class="btn full" id="reservar" ${ag.data && ag.hora ? "" : "disabled"}>${ag.hora ? `Reservar ${quandoTxt(ag.data, ag.hora)}` : "Escolha dia e horário"}</button>
        ${direto() ? "" : `<button class="btn sec full" id="enviar">Só mandar o design pelo WhatsApp</button>
        <button class="btn ghost full" id="baixar">Baixar imagem do meu design</button>`}
      </div>`;
  }

  function painelSinal(r, e) {
    if (!r.pago && r.expira <= Date.now()) {
      return `<div class="sinal-box expirou"><h3>⏰ O tempo para pagar o sinal acabou</h3>
        <p class="sub">O horário de ${quandoTxt(r.data, r.hora)} foi liberado. Você pode escolher de novo.</p>
        <button class="btn full" id="ag-novo">Escolher outro horário</button></div>`;
    }
    const pix = AGD.pixCopiaECola(r.sinal, "AG" + r.id);
    if (r.pago) {
      return `<div class="sinal-box ok"><h3>🎉 Pronto! Pedido enviado</h3>
        <p>Seu horário: <b>${quandoTxt(r.data, r.hora)}</b> · código <b>${r.id}</b></p>
        <p class="sub">Assim que o salão conferir o sinal, você recebe a confirmação${st.cliente.email ? " no seu e-mail e" : ""} pelo WhatsApp.</p>
        <button class="btn zap full" id="ag-zap">Abrir o WhatsApp de novo</button>
        <button class="btn ghost full" id="ag-novo">Fazer outro agendamento</button>
        <button class="link" id="ag-desmarcar" style="margin-top:8px">Preciso desmarcar este horário</button></div>`;
    }
    return `<div class="sinal-box">
      <h3>Falta só o sinal 💳</h3>
      <p>Seu horário <b>${quandoTxt(r.data, r.hora)}</b> está guardado por <b id="ag-cont">--:--</b>.</p>
      ${pix ? `<div class="pix-qr">${AGD.qrSVG(pix)}</div>
        <p class="pix-valor">Sinal: <b>${dinheiro(r.sinal)}</b> <small>(${AGD.cfg.sinalPercentual}% de ${dinheiro(r.valor || e.preco)})</small></p>
        <ol class="pix-passos"><li>Abra o app do seu banco e escolha <b>Pix › Ler QR Code</b> ou <b>Pix copia e cola</b>.</li>
          <li>Pague o sinal.</li><li>Toque no botão verde e mande o comprovante.</li></ol>
        <button class="btn sec full" id="ag-copiar" data-pix="${esc(pix)}">📋 Copiar código Pix</button>`
      : `<p class="pix-valor">Sinal: <b>${dinheiro(r.sinal)}</b>. O salão te passa a chave Pix pelo WhatsApp.</p>`}
      <button class="btn zap full" id="ag-paguei">✅ Já paguei! Enviar comprovante pelo WhatsApp</button>
      <button class="btn ghost full" id="ag-desistir">Escolher outro horário</button>
    </div>`;
  }

  function fotoRefHTML() {
    return `<div class="campo"><span>Foto de referência (opcional)</span>
        <div class="foto-ref">${st.foto ? `<img src="${st.foto}" alt="referência">` : ""}
          <label class="btn sec" style="padding:10px 16px">📷 ${st.foto ? "Trocar foto" : "Adicionar foto"}<input id="f-foto" type="file" accept="image/*" hidden></label>
          ${st.foto ? `<button class="btn ghost" id="f-foto-rm">Remover</button>` : ""}</div></div>`;
  }

  async function carregarHoras(forcar) {
    const box = $("#horas"), ag = st.ag; if (!box || !ag.data) return;
    const dia = ag.data, dur = duracaoAg();
    try {
      let occ = HORAS_CACHE[dia];
      if (!occ || forcar || Date.now() - occ.t > 60000) { occ = { t: Date.now(), l: await AGD.ocupados(dia) }; HORAS_CACHE[dia] = occ; }
      if (st.ag.data !== dia || !$("#horas")) return;
      const livres = AGD.horariosLivres(dia, dur, occ.l);
      if (ag.hora && !livres.includes(ag.hora)) { ag.hora = ""; atualizarBotaoReservar(); }
      $("#horas").innerHTML = livres.length
        ? livres.map(h => `<button class="hora ${ag.hora === h ? "on" : ""}" data-hora="${h}">${h}</button>`).join("")
        : `<p class="sub">Sem horários livres nesse dia 😕 Escolha outro dia.</p>`;
      $$("[data-hora]", app).forEach(b => b.onclick = () => {
        ag.hora = b.dataset.hora; salvar();
        $$("[data-hora]", app).forEach(x => x.classList.toggle("on", x === b));
        atualizarBotaoReservar();
        if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) { /* ok */ }
      });
    } catch (e) {
      $("#horas").innerHTML = `<p class="sub">Não consegui ver os horários (sem internet?). <button class="link" id="horas-de-novo">Tentar de novo</button></p>`;
      const b = $("#horas-de-novo"); if (b) b.onclick = () => carregarHoras(true);
    }
  }
  function atualizarBotaoReservar() {
    const b = $("#reservar"), ag = st.ag; if (!b) return;
    b.disabled = !(ag.data && ag.hora);
    b.textContent = ag.hora ? `Reservar ${quandoTxt(ag.data, ag.hora)}` : "Escolha dia e horário";
  }

  async function reservar() {
    const c = st.cliente, ag = st.ag;
    if (!c.nome.trim()) { toast("Escreva seu nome 😊"); $("#f-nome").focus(); return; }
    const zap = zapCliente(c.zap);
    if (zap.length < 12) { toast("Confira seu WhatsApp com DDD"); $("#f-zap").focus(); return; }
    if (c.aceite !== TERMOS_VERSAO) { toast("Leia e aceite as regras do agendamento"); $(".regras-box").scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    const b = $("#reservar"); b.disabled = true; b.textContent = "Reservando…";
    const e = estAtual(), sinal = AGD.sinal(e.preco);
    const servico = direto()
      ? `${byId(SERVICOS, st.servico).nome} · ${byId(TECNICAS, st.tecnica).nome} · só agendou (design no salão)`
      : `${byId(SERVICOS, st.servico).nome} · ${byId(TECNICAS, st.tecnica).nome} · ${byId(FORMATOS, st.formato).nome} · ${byId(COMPRIMENTOS, st.comprimento).nome}`;
    try {
      const res = await AGD.reservar({
        data: ag.data, hora: ag.hora, duracao: duracaoAg(), nome: c.nome.trim(), whatsapp: zap, email: (c.email || "").trim(),
        servico, valor: Math.round(e.preco), sinal,
        obs: [c.obs || "", `[Aceitou as regras v${TERMOS_VERSAO}: cancelamento até ${horasCanc()}h antes]`].filter(Boolean).join(" ")
      });
      ag.reserva = { id: res.id, expira: Number(res.expira), data: ag.data, hora: ag.hora, sinal, valor: Math.round(e.preco), direto: direto(), pago: false };
      guardarMeu({ id: res.id, data: ag.data, hora: ag.hora, sinal, valor: Math.round(e.preco), zap,
        servico: `${byId(SERVICOS, st.servico).nome} · ${byId(TECNICAS, st.tecnica).nome}`, status: "aguardando_sinal", expira: Number(res.expira), criado: Date.now() });
      delete HORAS_CACHE[ag.data];
      salvarJa(); atualizar(true);
      toast("Horário guardado! Agora é só pagar o sinal.");
    } catch (err) {
      toast(err.message || "Não deu certo. Tente de novo.");
      delete HORAS_CACHE[ag.data]; ag.hora = ""; atualizar();
    }
  }

  function ligarAgenda(p) {
    clearInterval(contadorT);
    $$("[data-dia]", p).forEach(b => b.onclick = () => {
      st.ag.data = b.dataset.dia; st.ag.hora = ""; salvar();
      $$("[data-dia]", p).forEach(x => x.classList.toggle("on", x === b));
      $("#horas").innerHTML = `<p class="sub">Carregando horários…</p>`;
      atualizarBotaoReservar(); carregarHoras();
    });
    const zp = $("#f-zap", p); if (zp) zp.oninput = () => { st.cliente.zap = zp.value; salvar(); };
    const em = $("#f-email", p); if (em) em.oninput = () => { st.cliente.email = em.value; salvar(); };
    const rs = $("#reservar", p); if (rs) rs.onclick = reservar;
    const vr = $("#ver-regras", p); if (vr) vr.onclick = abrirRegras;
    const ac = $("#f-aceite", p); if (ac) ac.onchange = () => { st.cliente.aceite = ac.checked ? TERMOS_VERSAO : ""; salvar(); };
    const dOn = $(".dia.on", p); if (dOn) dOn.scrollIntoView({ block: "nearest", inline: "center" });
    carregarHoras();
    const r = st.ag.reserva;
    const novo = () => { st.ag = { data: "", hora: "", reserva: null }; atualizar(true); };
    const bn = $("#ag-novo", p); if (bn) bn.onclick = novo;
    const bd = $("#ag-desistir", p); if (bd) bd.onclick = () => { if (confirm("Liberar esse horário e escolher outro?")) novo(); };
    const bc = $("#ag-copiar", p); if (bc) bc.onclick = () => {
      const t = bc.dataset.pix;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Código Pix copiado! Cole no app do banco."))
        .catch(() => { prompt("Copie o código Pix:", t); });
    };
    const bp = $("#ag-paguei", p); if (bp) bp.onclick = () => { r.pago = true; atualizarMeu(r.id, { pago: true }); salvarJa(); enviar(); atualizar(); };
    const bz = $("#ag-zap", p); if (bz) bz.onclick = enviar;
    const bdm = $("#ag-desmarcar", p); if (bdm) bdm.onclick = abrirDesmarcar;
    const cont = $("#ag-cont", p);
    if (cont && r) {
      const tic = () => {
        const s = Math.max(0, Math.round((r.expira - Date.now()) / 1000));
        cont.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
        if (!s) { clearInterval(contadorT); atualizar(); }
      };
      tic(); contadorT = setInterval(tic, 1000);
    }
  }

  function painelEnviar() {
    const e = estimativa(st), c = st.cliente;
    const linhas = [
      ["Serviço", byId(SERVICOS, st.servico).nome],
      ["Técnica", byId(TECNICAS, st.tecnica).nome],
      ["Formato", byId(FORMATOS, st.formato).nome],
      ["Comprimento", byId(COMPRIMENTOS, st.comprimento).nome]
    ].concat(gruposUnhas().map(g => [g.dedos, g.t]));
    const comAgenda = agendaLigada();
    return `<h2>${comAgenda ? "Resumo e agendamento" : "Resumo e envio"}</h2><p class="sub">${comAgenda ? "Confira seu design e escolha o melhor horário." : "Confira tudo e mande para o salão."}</p>
      ${avisosHTML()}
      <div class="resumo">${linhas.map(([a, b]) => `<div class="resumo-linha"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join("")}</div>
      <div class="estimativa"><div><b>${dinheiro(e.preco)}</b><small>estimativa</small></div><div><b>${horas(e.tempo)}</b><small>duração aprox.</small></div></div>
      <p class="obs-preco">Valor aproximado. A profissional confirma o preço final ao avaliar suas unhas.</p>
      ${comAgenda ? painelAgendar() + `<button class="btn ghost full" id="recomecar">Recomeçar do zero</button>` + nav() : `
      <label class="campo"><span>Seu nome *</span><input id="f-nome" value="${esc(c.nome)}" placeholder="Como podemos te chamar?" autocomplete="name"></label>
      <div class="duas">
        <label class="campo"><span>Dia preferido</span><input id="f-data" type="date" value="${esc(c.data)}"></label>
        <label class="campo"><span>Horário</span><input id="f-hora" type="time" value="${esc(c.hora)}"></label>
      </div>
      <label class="campo"><span>Observações</span><textarea id="f-obs" placeholder="Ex.: tenho alergia a…, quero a francesinha bem fininha…">${esc(c.obs)}</textarea></label>
      <div class="campo"><span>Foto de referência (opcional)</span>
        <div class="foto-ref">${st.foto ? `<img src="${st.foto}" alt="referência">` : ""}
          <label class="btn sec" style="padding:10px 16px">📷 ${st.foto ? "Trocar foto" : "Adicionar foto"}<input id="f-foto" type="file" accept="image/*" hidden></label>
          ${st.foto ? `<button class="btn ghost" id="f-foto-rm">Remover</button>` : ""}</div></div>
      <div class="acoes">
        <button class="btn zap full" id="enviar">Enviar pelo WhatsApp</button>
        <button class="btn sec full" id="baixar">Baixar imagem do meu design</button>
        <button class="btn ghost full" id="recomecar">Recomeçar do zero</button>
      </div>
      ${nav()}`}`;
  }

  function bindPainel(p) {
    const on = (sel, fn) => $$(sel, p).forEach(b => b.onclick = () => fn(b));
    on("[data-servico]", b => { st.servico = b.dataset.servico; atualizar(); });
    on("[data-tecnica]", b => {
      st.tecnica = b.dataset.tecnica;
      const t = byId(TECNICAS, st.tecnica);
      if (!t.alonga && (st.comprimento === "longo" || st.comprimento === "extra")) {
        st.comprimento = "medio"; toast("Comprimento ajustado para médio: essa técnica não alonga.");
      }
      atualizar();
    });
    on("[data-formato]", b => { st.formato = b.dataset.formato; atualizar(); });
    on("[data-comprimento]", b => { st.comprimento = b.dataset.comprimento; atualizar(); });
    on("[data-cor]", b => { setUnhas({ cor: b.dataset.cor }); atualizar(); });
    on("[data-cor2]", b => { setUnhas({ cor2: b.dataset.cor2 }); atualizar(); });
    on("[data-acabamento]", b => { setUnhas({ acabamento: b.dataset.acabamento }); atualizar(); });
    on("[data-design]", b => {
      const u = atual(), patch = { design: b.dataset.design };
      if (u.cor2 === u.cor) patch.cor2 = "#ffffff";
      if (b.dataset.design === "baby_boomer" && !NOME_COR[u.cor]) patch.cor2 = "#fffaf6";
      setUnhas(patch); atualizar();
    });
    on("[data-pedrarias]", () => { setUnhas({ pedrarias: !atual().pedrarias }); atualizar(); });
    on("[data-atalho]", b => {
      const a = b.dataset.atalho;
      if (a === "copiar") { const u = Object.assign({}, atual()); st.unhas = st.unhas.map(() => Object.assign({}, u)); st.sel = [0, 1, 2, 3, 4]; toast("Copiado para todas as unhas"); }
      else { st.sel = a === "anelar" ? [3] : [1, 3]; toast(a === "anelar" ? "Agora você está editando só o anelar" : "Editando anelar e indicador"); }
      atualizar();
    });
    // cor livre: atualiza a prévia ao arrastar e o painel ao soltar
    [["#cor-livre", "cor"], ["#cor2-livre", "cor2"]].forEach(([id, k]) => {
      const inp = $(id, p); if (!inp) return;
      inp.oninput = () => { setUnhas({ [k]: inp.value }); salvar(); renderPrevia(); };
      inp.onchange = () => atualizar();
    });
    // formulário
    [["#f-nome", "nome"], ["#f-data", "data"], ["#f-hora", "hora"], ["#f-obs", "obs"]].forEach(([id, k]) => {
      const inp = $(id, p); if (inp) inp.oninput = () => { st.cliente[k] = inp.value; salvar(); };
    });
    const foto = $("#f-foto", p);
    if (foto) foto.onchange = () => {
      const f = foto.files[0]; if (!f) return;
      reduzirImagem(f, 900).then(url => { st.foto = url; atualizar(); });
    };
    const rm = $("#f-foto-rm", p); if (rm) rm.onclick = () => { st.foto = ""; atualizar(); };
    const env = $("#enviar", p); if (env) env.onclick = enviar;
    if ((st.passo === 5 || direto()) && agendaLigada()) ligarAgenda(p); else clearInterval(contadorT);
    const bx = $("#baixar", p); if (bx) bx.onclick = () => gerarImagem().then(bl => baixar(bl));
    const rc = $("#recomecar", p); if (rc) rc.onclick = () => { if (confirm("Apagar seu design e começar de novo?")) { st = novoEstado(); render(); scrollTo(0, 0); } };
  }

  function reduzirImagem(file, max) {
    return new Promise(res => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const s = Math.min(1, max / Math.max(img.width, img.height));
          const cv = document.createElement("canvas"); cv.width = img.width * s; cv.height = img.height * s;
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          res(cv.toDataURL("image/jpeg", 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  // ============================================================
  //  IMAGEM + WHATSAPP
  // ============================================================
  // reserva feita pela tela "só agendar": não manda imagem de design
  const semDesign = () => { const r = st.ag && st.ag.reserva; return r ? !!r.direto : direto(); };
  // com agendamento: a mensagem leva o resumo das regras aceitas (fica como prova na conversa)
  function regrasZap(rv) {
    if (!rv) return [];
    const txt = regrasResumo().map(x => "• " + x.replace(/<\/?b>/g, "*"));
    return ["", `*Regras que aceitei no app (versão ${TERMOS_VERSAO}):*`].concat(txt, ["✅ Li e aceito as regras do agendamento."]);
  }
  function textoPedido() {
    const e = estimativa(st), c = st.cliente;
    const L = [];
    L.push(`Olá! Montei minha unha pelo app 💅`);
    if (c.nome) L.push(`*Nome:* ${c.nome}`);
    const rv = agendaLigada() && st.ag && st.ag.reserva;
    if (rv) {
      L[0] = `Olá! Agendei pelo app 💅`;
      L.push(`*Horário:* ${quandoTxt(rv.data, rv.hora)}`);
      L.push(`*Código:* ${rv.id}`);
      L.push(`*Sinal:* ${dinheiro(rv.sinal)} (segue o comprovante)`);
    } else if (c.data || c.hora) {
      const d = c.data ? c.data.split("-").reverse().join("/") : "";
      L.push(`*Quando:* ${[d, c.hora].filter(Boolean).join(" às ")}`);
    }
    L.push("");
    L.push(`*Serviço:* ${byId(SERVICOS, st.servico).nome}`);
    L.push(`*Técnica:* ${byId(TECNICAS, st.tecnica).nome}`);
    if (semDesign()) {
      L.push(`_O desenho eu combino aí no salão._`);
      L.push("");
      L.push(`*Valor:* a partir de ${dinheiro(rv && rv.valor ? rv.valor : estimativaBase(st).preco)}`);
      if (c.obs) L.push(`*Obs.:* ${c.obs}`);
      return L.concat(regrasZap(rv)).join("\n");
    }
    L.push(`*Formato:* ${byId(FORMATOS, st.formato).nome}`);
    L.push(`*Comprimento:* ${byId(COMPRIMENTOS, st.comprimento).nome}`);
    gruposUnhas().forEach(g => L.push(`• _${g.dedos}:_ ${g.t}`));
    L.push("");
    L.push(`*Estimativa:* ${dinheiro(e.preco)} · ${horas(e.tempo)}`);
    if (c.obs) L.push(`*Obs.:* ${c.obs}`);
    return L.concat(regrasZap(rv)).join("\n");
  }

  function quebrar(txt, max) {
    const out = []; let linha = "";
    txt.split(" ").forEach(p => {
      if ((linha + " " + p).trim().length > max) { out.push(linha); linha = p; }
      else linha = (linha + " " + p).trim();
    });
    if (linha) out.push(linha);
    return out;
  }

  function gerarImagem() {
    const W = 1080, Hh = 1350, bg = "#F5F0EA";
    const temFoto = !!st.foto;
    const maxC = temFoto ? 40 : 58;
    const linhas = [];
    linhas.push(["b", `${byId(TECNICAS, st.tecnica).nome} · ${byId(SERVICOS, st.servico).nome}`]);
    linhas.push(["n", `${byId(FORMATOS, st.formato).nome} · ${byId(COMPRIMENTOS, st.comprimento).nome}`]);
    gruposUnhas().forEach(g => quebrar(`${g.dedos}: ${g.t}`, maxC).forEach((l, i) => linhas.push([i ? "n" : "n", l])));
    const e = estimativa(st);
    linhas.push(["r", `Estimativa: ${dinheiro(e.preco)} · ${horas(e.tempo)}`]);
    if (st.cliente.nome) linhas.push(["n", `Cliente: ${st.cliente.nome}`]);
    const mao = maoSVG(st, { pid: "ex", bg: "#EAE0D5", embed: true }).replace("<svg ", `<svg x="80" y="190" width="920" height="745" preserveAspectRatio="xMidYMin slice" `);
    let txt = "", y = 1010;
    linhas.slice(0, 9).forEach(([tipo, l]) => {
      const fw = tipo === "b" ? 700 : 400, col = tipo === "r" ? "#8D4552" : "#181211";
      txt += `<text x="90" y="${y}" font-family="Georgia, serif" font-size="${tipo === "b" ? 34 : 28}" font-weight="${fw}" fill="${col}">${esc(l)}</text>`;
      y += tipo === "b" ? 46 : 40;
    });
    const fotoSVG = temFoto ? `<text x="990" y="1000" text-anchor="end" font-family="Arial" font-size="22" fill="#6D5F5A">Referência</text>
      <clipPath id="fr"><rect x="740" y="1015" width="250" height="250" rx="20"/></clipPath>
      <image href="${st.foto}" x="740" y="1015" width="250" height="250" preserveAspectRatio="xMidYMid slice" clip-path="url(#fr)"/>` : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <defs>${sharedDefs()}</defs>
      <rect width="${W}" height="${Hh}" fill="${bg}"/>
      <text x="540" y="95" text-anchor="middle" font-family="Georgia, serif" font-size="52" font-weight="700" fill="#181211">${esc(CFG.nome)}</text>
      <text x="540" y="145" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" fill="#6D5F5A">Meu design de unhas</text>
      <rect x="80" y="190" width="920" height="745" rx="36" fill="#EAE0D5"/>
      <clipPath id="cl"><rect x="80" y="190" width="920" height="745" rx="36"/></clipPath>
      <g clip-path="url(#cl)">${mao}</g>
      ${txt}${fotoSVG}
    </svg>`;
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement("canvas"); cv.width = W; cv.height = Hh;
        cv.getContext("2d").drawImage(img, 0, 0);
        cv.toBlob(b => b ? res(b) : rej(new Error("falha ao gerar imagem")), "image/png");
      };
      img.onerror = rej;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function baixar(blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "meu-design-de-unhas.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Imagem salva!");
  }

  async function enviar() {
    if (!st.cliente.nome.trim()) { toast("Escreva seu nome antes de enviar 😊"); $("#f-nome").focus(); return; }
    const texto = textoPedido();
    let blob = null;
    if (semDesign()) { window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank"); return; }
    try { blob = await gerarImagem(); } catch (e) { /* segue só com o texto */ }
    const arquivo = blob ? new File([blob], "meu-design-de-unhas.png", { type: "image/png" }) : null;
    // celular: compartilha imagem + texto direto (a cliente escolhe o WhatsApp)
    if (arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], text: texto, title: "Meu design de unhas" });
        return;
      } catch (e) { if (e && e.name === "AbortError") return; }
    }
    // computador / sem suporte: baixa a imagem e abre o WhatsApp com o texto
    if (blob) baixar(blob);
    const url = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(texto + (blob ? "\n\n(vou mandar a imagem do design em seguida)" : ""))}`;
    window.open(url, "_blank");
  }

  // ============================================================
  //  INÍCIO
  // ============================================================
  $("#shared-defs").innerHTML = `<defs>${sharedDefs()}</defs>`;
  $("#salao-nome").textContent = CFG.nome;
  $("#salao-slogan").textContent = CFG.slogan;
  document.title = CFG.nome + " · Monte sua unha";
  $("#btn-home").onclick = () => { st.tela = "inicio"; render(); scrollTo(0, 0); };
  $("#btn-topo-cta").textContent = agendaLigada() ? "Agendar" : "Montar unha";
  $("#btn-topo-cta").onclick = () => {
    if (agendaLigada()) st.tela = "agendar"; else { st.passo = 0; st.tela = "montador"; }
    render(); scrollTo(0, 0);
  };

  // ---------- menu ----------
  const gaveta = $("#gaveta"), fundoG = $("#gaveta-fundo"), btnMenu = $("#btn-menu");
  const ICM = {
    casa: '<path d="M4 11.5 12 5l8 6.5V20h-5v-5h-6v5H4z"/>',
    pincel: '<path d="M14.5 4.5l5 5-8.5 8.5H6v-5z"/><path d="M12.5 6.5l5 5"/>',
    luz: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/>',
    camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    zap: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/>',
    xcal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M10 13.5l4 4M14 13.5l-4 4"/>',
    lista: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
    doc: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>'
  };
  const ic = n => `<svg viewBox="0 0 24 24">${ICM[n]}</svg>`;
  function menuHTML() {
    const zap = CFG.whatsapp ? `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo app " + CFG.nome + ".")}` : "";
    return `<div class="g-cab"><b>${CFG.nome}</b><small>${CFG.cidade || CFG.slogan || ""}</small>
        <button class="g-fechar" data-m="fechar" aria-label="Fechar menu">×</button></div>
      <button data-m="inicio">${ic("casa")}Início</button>
      <button data-m="montar">${ic("pincel")}Montar minha unha</button>
      <button data-m="quiz">${ic("luz")}Me ajuda a escolher</button>
      <button data-m="foto">${ic("camera")}Usar foto da minha mão</button>
      ${agendaLigada() ? `<button data-m="agendar">${ic("cal")}Agendar horário</button>` : ""}
      ${zap ? `<a href="${zap}" target="_blank" rel="noopener">${ic("zap")}Falar no WhatsApp</a>` : ""}
      ${agendaLigada() ? `<button data-m="meus">${ic("lista")}Meus agendamentos${meusProximos().length ? ` <span class="g-num">${meusProximos().length}</span>` : ""}</button>` : ""}
      ${agendaLigada() ? `<button data-m="regras">${ic("doc")}Regras e privacidade</button>` : ""}
      <div class="g-sep"></div>
      <a href="salao.html${CFG._slug ? "?salao=" + encodeURIComponent(CFG._slug) : ""}" class="g-salao">${ic("chave")}Área do salão</a>`;
  }
  function menu(abrir) {
    if (abrir) gaveta.innerHTML = menuHTML();
    document.body.classList.toggle("menu-aberto", abrir);
    gaveta.setAttribute("aria-hidden", abrir ? "false" : "true");
    btnMenu.setAttribute("aria-expanded", abrir ? "true" : "false");
  }
  btnMenu.onclick = () => menu(!document.body.classList.contains("menu-aberto"));
  fundoG.onclick = () => menu(false);
  document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
  gaveta.onclick = e => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    const m = b.dataset.m; menu(false);
    if (m === "inicio") st.tela = "inicio";
    else if (m === "montar") { st.tela = "montador"; st.passo = 0; }
    else if (m === "agendar") st.tela = "agendar";
    else if (m === "quiz") { st.quiz = { i: 0, r: {} }; st.tela = "quiz"; }
    else if (m === "foto") { st.passo = 3; return abrirMinhaMao(false); }
    else if (m === "regras") return abrirRegras();
    else if (m === "desmarcar") return abrirDesmarcar();
    else if (m === "meus") return abrirMeus();
    else return;
    render(); scrollTo(0, 0);
  };
  render();
})();
