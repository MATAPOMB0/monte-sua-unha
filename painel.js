  (function () {
    "use strict";
    const CFG = window.SALAO, A = window.AGENDA, app = document.getElementById("app");
    const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
    const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    const diaTxt = iso => `${DIAS[new Date(iso + "T12:00:00").getDay()]}, ${A.dataBR(iso)}`;
    document.getElementById("nome").textContent = CFG.nome;
    const SLUG = CFG._slug || "";
    const PIN_KEY = "pin-salao:" + (SLUG || "root");
    const verApp = document.querySelector(".ver-app");
    if (verApp && SLUG) verApp.href = "./?salao=" + encodeURIComponent(SLUG);
    let pin = sessionStorage.getItem(PIN_KEY) || "", lista = [], verTodas = false, toastT, form = null, ultDia = "";
    let diaLive = "", autoOn = true, autoTimer = null, ultSync = null, idsConhecidos = new Set();
    const isoHojeFn = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`; };
    const min2h = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    const h2min = s => { const [h, m] = String(s || "00:00").split(":").map(Number); return h * 60 + (m || 0); };
    const moedaBR = v => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    function tocarAviso() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
        const c = new Ctx(), o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(880, c.currentTime); o.frequency.exponentialRampToValueAtTime(1174, c.currentTime + 0.16);
        g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.42);
        o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.44);
      } catch (e) {}
    }
    const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); };
    const situacao = r => r.status === "aguardando_sinal" && Number(r.expira) <= Date.now() ? "expirado" : r.status;
    const SELO = { aguardando_sinal: "Aguardando sinal", confirmado: "Confirmado", cancelado: "Cancelado", cancelado_cliente: "Cliente desmarcou", expirado: "Expirado" };
    const cancelada = s => String(s).indexOf("cancelado") === 0;
    const DEVOL = { pendente: "Sinal pendente de devolução", feita: "Sinal devolvido", nao: "Sinal retido pelo salão (cancelamento tardio)" };

    function telaEntrar(erro) {
      pararAuto();
      if (typeof mostrarAbas === "function") mostrarAbas(false);
      app.innerHTML = `<div class="painel entrar">
        <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--rose-d);margin-bottom:6px;">Acesso Restrito do Estúdio</div>
        <h2>Entrar no Painel</h2><p class="sub">Digite a senha do salão <b>${esc(CFG.nome)}</b>.${A.modoTeste() ? " (modo teste: 1234)" : ""}</p>
        <label class="campo"><span>Senha do painel</span><div class="pin-wrap"><input id="pin" type="password" inputmode="numeric" autocomplete="current-password" style="padding-right:76px;"><button type="button" class="pin-olho" id="pinOlho">Ver</button></div></label>
        ${erro ? `<p class="sub" style="color:#b33;font-weight:600;">${esc(erro)}</p>` : ""}
        <button class="btn full" id="entrar">Acessar Painel Ao Vivo</button></div>`;
      const go = () => { pin = $("#pin").value.trim(); carregar(); };
      $("#pinOlho").onclick = () => { const p = $("#pin"); const show = p.type === "password"; p.type = show ? "text" : "password"; $("#pinOlho").textContent = show ? "Ocultar" : "Ver"; };
      $("#entrar").onclick = go; $("#pin").onkeydown = e => { if (e.key === "Enter") go(); }; $("#pin").focus();
    }

    function iniciarAuto() {
      pararAuto();
      if (!autoOn || !pin) return;
      autoTimer = setInterval(() => {
        if (document.hidden || aba === "ajustes" || form) return;
        carregar(true);
      }, 25000);
    }
    function pararAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }

    async function carregar(silencioso) {
      if (!silencioso) app.innerHTML = `<p class="vazio">Carregando…</p>`;
      try {
        const nova = await A.lista(pin);
        if (silencioso && idsConhecidos.size) {
          const recem = nova.filter(r => !idsConhecidos.has(r.id) && ["aguardando_sinal", "confirmado"].includes(situacao(r)) && r.tipo !== "bloqueio");
          if (recem.length) { tocarAviso(); toast(`Novo agendamento: ${recem[0].nome} (${A.dataBR(recem[0].data)} às ${recem[0].hora})`); }
        }
        lista = nova;
        idsConhecidos = new Set(lista.map(r => r.id));
        ultSync = new Date();
        sessionStorage.setItem(PIN_KEY, pin);
        mostrarAbas(true);
        iniciarAuto();
        if (aba === "ajustes") telaAjustes();
        else if (aba === "aovivo") desenharAoVivo();
        else if (aba === "clientes") desenharClientes();
        else if (aba === "divulgar") desenharDivulgar();
        else desenhar();
      }
      catch (e) {
        if (silencioso) return;
        sessionStorage.removeItem(PIN_KEY);
        telaEntrar(e.message === "Senha errada" ? "Senha errada." : "Não consegui conectar. Confira a internet.");
      }
    }

    // ============================================================
    //  ABA AO VIVO — grade visual em tempo real + faturamento
    // ============================================================
    const SEM_CH = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
    const SEM_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    let prefillHora = "";

    function desenharAoVivo() {
      const hoje = isoHojeFn();
      if (!diaLive || diaLive < hoje) diaLive = hoje;
      const agora = new Date(), minAgora = agora.getHours() * 60 + agora.getMinutes();
      const ativas = lista.filter(r => ["aguardando_sinal", "confirmado"].includes(situacao(r)));
      const cliAtivas = ativas.filter(r => r.tipo !== "bloqueio");
      const deHoje = cliAtivas.filter(r => r.data === hoje).sort((a, b) => a.hora.localeCompare(b.hora));
      const pendentes = cliAtivas.filter(r => situacao(r) === "aguardando_sinal");
      const mesAtual = hoje.slice(0, 7);
      const confMes = cliAtivas.filter(r => r.data.startsWith(mesAtual) && situacao(r) === "confirmado");
      const fatHoje = deHoje.reduce((s, r) => s + Number(r.valor || 0), 0);
      const fatMes = confMes.reduce((s, r) => s + Number(r.valor || 0), 0);
      const sinaisMes = confMes.reduce((s, r) => s + Number(r.sinal || 0), 0);

      // Próximo ou em atendimento agora
      let emCurso = null, proximo = null;
      deHoje.forEach(r => {
        const ini = h2min(r.hora), fim = ini + Number(r.duracao || 60);
        if (minAgora >= ini && minAgora < fim) emCurso = r;
        else if (!proximo && ini > minAgora) proximo = r;
      });
      if (!emCurso && !proximo) {
        proximo = cliAtivas.filter(r => r.data > hoje).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))[0] || null;
      }

      const proxTitulo = emCurso ? `${esc(emCurso.hora)} · Em mesa` : proximo ? (proximo.data === hoje ? `Hoje ${esc(proximo.hora)}` : `${A.dataBR(proximo.data).slice(0, 5)} ${esc(proximo.hora)}`) : "Agenda livre";
      const proxSub = emCurso ? `${esc(emCurso.nome)} agora` : proximo ? `${esc(proximo.nome)} · ${esc(proximo.servico || "Agendado")}` : "Sem próximos horários";
      const syncTxt = ultSync ? ultSync.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";

      // 14 dias na faixa horizontal
      const diasStrip = [];
      for (let i = 0; i < 14; i++) {
        const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i);
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const faixas = (CFG.agenda.horarios || {})[SEM_CH[d.getDay()]] || [];
        const folga = (CFG.agenda.folgas || []).includes(iso);
        const qtd = cliAtivas.filter(r => r.data === iso).length;
        diasStrip.push({ iso, sem: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : SEM_CURTO[d.getDay()], num: d.getDate(), qtd, fechado: !faixas.length || folga });
      }

      // Itens do dia selecionado + grade visual
      const doDia = ativas.filter(r => r.data === diaLive).sort((a, b) => a.hora.localeCompare(b.hora));
      const dSel = new Date(diaLive + "T12:00:00");
      const faixasDia = (CFG.agenda.horarios || {})[SEM_CH[dSel.getDay()]] || [];
      const folgaDia = (CFG.agenda.folgas || []).includes(diaLive);
      const fatDia = doDia.filter(r => r.tipo !== "bloqueio").reduce((s, r) => s + Number(r.valor || 0), 0);

      // Monta timeline mesclando horários livres do expediente e agendamentos
      const blocos = [];
      const ocupados = doDia.map(r => ({ ini: h2min(r.hora), fim: h2min(r.hora) + Number(r.duracao || 60), r }));
      ocupados.forEach(o => blocos.push({ tipo: "item", ini: o.ini, fim: o.fim, r: o.r }));
      if (!folgaDia) {
        const passo = Math.max(30, Number(CFG.agenda.intervalo) || 60);
        faixasDia.forEach(fx => {
          const [a, b] = fx.split("-").map(h2min);
          for (let t = a; t + 60 <= b; t += Math.max(60, passo)) {
            if (!ocupados.some(o => t < o.fim && t + 60 > o.ini)) {
              blocos.push({ tipo: "livre", ini: t, fim: Math.min(t + 60, b) });
            }
          }
        });
      }
      blocos.sort((a, b) => a.ini - b.ini);

      let linhaAgoraMostrada = false;
      let timelineHTML = "";
      if (!blocos.length) {
        timelineHTML = `<p class="vazio">${folgaDia ? "Dia marcado como folga / fechado." : "Nenhum horário de atendimento configurado para esse dia da semana."}</p>`;
      } else {
        blocos.forEach(b => {
          if (diaLive === hoje && !linhaAgoraMostrada && b.ini >= minAgora) {
            linhaAgoraMostrada = true;
            timelineHTML += `<div class="agora-linha">Agora · ${min2h(minAgora)}</div>`;
          }
          if (b.tipo === "livre") {
            const hStr = min2h(b.ini);
            timelineHTML += `<div class="slot-row"><div class="slot-hora">${hStr}</div>
              <button type="button" class="slot-livre" data-encaixar="${hStr}"><span>Horário livre · ${hStr}–${min2h(b.fim)}</span><b>＋ Encaixar</b></button></div>`;
            return;
          }
          const r = b.r, s = situacao(r), fim = min2h(b.fim), blq = r.tipo === "bloqueio";
          const emAtend = !blq && diaLive === hoje && minAgora >= b.ini && minAgora < b.fim;
          const cls = blq ? "bloqueio" : emAtend ? "em_curso" : s;
          timelineHTML += `<div class="slot-row"><div class="slot-hora">${esc(r.hora)}</div>
            <div class="slot-card ${cls}">
              <div class="slot-top">
                <span class="slot-nome">${esc(r.nome)}</span>
                <span class="selo ${blq ? "cancelado" : emAtend ? "confirmado" : s}">${blq ? "Bloqueado" : emAtend ? "Em atendimento" : SELO[s]}</span>
              </div>
              <div class="slot-sub">${esc(r.hora)}–${fim}${!blq && r.servico ? ` · ${esc(r.servico)}` : ""}${!blq && Number(r.valor) ? ` · <b>${CFG.moeda} ${esc(r.valor)}</b>` : ""}${!blq && Number(r.sinal) ? ` (sinal ${CFG.moeda} ${esc(r.sinal)})` : ""}</div>
              ${r.obs ? `<div class="obs">Obs.: ${esc(r.obs)}</div>` : ""}
              <div class="slot-acoes">
                ${!blq && s === "aguardando_sinal" ? `<button class="btn zap" data-confirmar="${esc(r.id)}">Confirmar Pix</button>` : ""}
                ${!blq && r.whatsapp ? `<a class="btn sec" href="https://wa.me/${esc(r.whatsapp)}" target="_blank" rel="noopener" style="text-decoration:none">WhatsApp ↗</a>` : ""}
                <button class="btn ghost" data-cancelar="${esc(r.id)}">${blq ? "Liberar" : "Cancelar"}</button>
              </div>
            </div></div>`;
        });
        if (diaLive === hoje && !linhaAgoraMostrada) {
          timelineHTML += `<div class="agora-linha">Agora · ${min2h(minAgora)}</div>`;
        }
      }

      app.innerHTML = `${A.modoTeste() ? `<div class="modo-teste">Modo teste: reservas salvas neste aparelho.</div>` : ""}
        <div class="live-bar">
          <div class="live-ind"><i class="live-dot ${autoOn ? "" : "off"}"></i><span>${autoOn ? "AO VIVO · Tempo Real" : "Atualização pausada"}</span><span class="live-meta">· sincronizado ${syncTxt}</span></div>
          <div class="filtros">
            <button class="chip ${autoOn ? "on" : ""}" id="toggle-auto">${autoOn ? "Auto 25s: ON" : "Auto: OFF"}</button>
            <button class="chip" id="live-refresh">↻ Agora</button>
          </div>
        </div>
        ${devolverHTML()}
        <div class="live-kpis">
          <div class="lkpi now"><span>Próxima cliente</span><b>${proxTitulo}</b><small>${proxSub}</small></div>
          <div class="lkpi"><span>Hoje na agenda</span><b>${deHoje.length} ${deHoje.length === 1 ? "cliente" : "clientes"}</b><small>${fatHoje ? `Previsto ${moedaBR(fatHoje)}` : "Sem valores hoje"}</small></div>
          <div class="lkpi ${pendentes.length ? "warn" : ""}"><span>Esperando Pix</span><b>${pendentes.length}</b><small>${pendentes.length ? "Confirme para travar" : "Tudo em dia"}</small></div>
          <div class="lkpi ok"><span>Confirmado no mês</span><b>${moedaBR(fatMes)}</b><small>${confMes.length} atend. · ${moedaBR(sinaisMes)} sinal</small></div>
        </div>
        <div class="live-dias">${diasStrip.map(d => `<button type="button" class="ldia ${d.iso === diaLive ? "on" : ""} ${d.fechado ? "fechado" : ""}" data-ldia="${d.iso}"><small>${d.sem}</small><b>${d.num}</b><span class="cnt ${d.qtd ? "" : "z"}">${d.qtd ? d.qtd + " agend." : (d.fechado ? "fechado" : "livre")}</span></button>`).join("")}</div>
        ${form ? formHTML() : ""}
        <div class="grade-wrap">
          <div class="grade-head">
            <div><h3>${diaTxt(diaLive)}</h3><small class="leve">${doDia.filter(r => r.tipo !== "bloqueio").length} agendamento(s)${fatDia ? ` · ${moedaBR(fatDia)} previstos` : ""}</small></div>
            <div class="filtros"><button class="chip on" id="live-novo">+ Novo</button><button class="chip" id="live-blq">Bloquear</button></div>
          </div>
          <div class="timeline">${timelineHTML}</div>
        </div>`;

      $("#toggle-auto").onclick = () => { autoOn = !autoOn; if (autoOn) iniciarAuto(); else pararAuto(); desenharAoVivo(); };
      $("#live-refresh").onclick = () => carregar(false);
      $("#live-novo").onclick = () => { ultDia = diaLive; prefillHora = ""; form = "cliente"; desenharAoVivo(); $("#n-nome").focus(); };
      $("#live-blq").onclick = () => { ultDia = diaLive; prefillHora = ""; form = "bloqueio"; desenharAoVivo(); };
      if (form) ligarForm();
      $$("[data-ldia]").forEach(b => b.onclick = () => { diaLive = b.dataset.ldia; form = null; desenharAoVivo(); });
      $$("[data-encaixar]").forEach(b => b.onclick = () => { ultDia = diaLive; prefillHora = b.dataset.encaixar; form = "cliente"; desenharAoVivo(); const h = $("#n-hora"); if (h) h.value = prefillHora; $("#n-nome").focus(); });
      ligarAcoesComuns();
    }

    function ligarAcoesComuns() {
      $$("[data-confirmar]").forEach(b => b.onclick = async () => {
        b.disabled = true; b.textContent = "Confirmando…";
        try { const { reserva } = await A.confirmar(b.dataset.confirmar, pin); trocar(reserva); avisar(reserva); toast("Confirmado! Agora é só enviar a mensagem para a cliente."); }
        catch (e) { toast(e.message); b.disabled = false; }
      });
      $$("[data-devolvido]").forEach(b => b.onclick = async () => {
        const r = lista.find(x => x.id === b.dataset.devolvido);
        if (!confirm(`Você já devolveu o sinal de ${CFG.moeda} ${r.sinal} para ${r.nome} no app do banco?`)) return;
        b.disabled = true; b.textContent = "Salvando…";
        try { await A.devolvido(r.id, pin); r.devolucao = "feita"; redesenharAtual(); toast("Anotado: sinal devolvido."); }
        catch (e) { toast(e.message); b.disabled = false; b.textContent = "Já devolvi"; }
      });
      $$("[data-avisar]").forEach(b => b.onclick = () => avisar(lista.find(r => r.id === b.dataset.avisar)));
      $$("[data-cancelar]").forEach(b => b.onclick = async () => {
        const r = lista.find(x => x.id === b.dataset.cancelar);
        if (!confirm(`Cancelar o horário de ${r.nome} (${A.dataBR(r.data)} às ${r.hora})? O horário fica livre para outra cliente.`)) return;
        try { const { reserva } = await A.cancelar(r.id, pin); trocar(reserva); toast("Cancelado. O horário ficou livre."); }
        catch (e) { toast(e.message); }
      });
    }
    function redesenharAtual() {
      if (aba === "aovivo") desenharAoVivo();
      else if (aba === "clientes") desenharClientes();
      else if (aba === "divulgar") desenharDivulgar();
      else desenhar();
    }

    // ============================================================
    //  ABA CLIENTES (CRM AUTOMÁTICO + ALERTA DE MANUTENÇÃO 21-45d)
    // ============================================================
    let crmFiltro = "todas", crmBusca = "";
    function linkPublicoSalao() {
      const base = location.href.replace(/salao\.html.*$/i, "");
      return SLUG ? `${base}?salao=${encodeURIComponent(SLUG)}` : base;
    }
    function desenharClientes() {
      const hojeMs = new Date(isoHojeFn() + "T12:00:00").getTime();
      const map = new Map();
      lista.filter(r => r.tipo !== "bloqueio" && !cancelada(situacao(r)) && situacao(r) !== "expirado").forEach(r => {
        const zap = String(r.whatsapp || "").replace(/\D/g, "");
        const chave = zap.slice(-9) || String(r.nome || "").trim().toLowerCase();
        if (!chave) return;
        const cur = map.get(chave) || { nome: r.nome || "Cliente", zap, visitas: 0, total: 0, ultimaData: "", ultimoServ: "" };
        cur.visitas += 1;
        cur.total += Number(r.valor || 0);
        if (!cur.ultimaData || r.data > cur.ultimaData) {
          cur.ultimaData = r.data;
          cur.ultimoServ = r.servico || "Atendimento";
          if (r.nome) cur.nome = r.nome;
          if (zap) cur.zap = zap;
        }
        map.set(chave, cur);
      });
      const todas = Array.from(map.values()).map(c => {
        const diffDias = c.ultimaData ? Math.floor((hojeMs - new Date(c.ultimaData + "T12:00:00").getTime()) / 86400000) : 0;
        return Object.assign(c, { dias: diffDias, naJanela: diffDias >= 21 && diffDias <= 45 });
      }).sort((a, b) => (b.naJanela - a.naJanela) || (b.ultimaData || "").localeCompare(a.ultimaData || ""));

      const qtdRet = todas.filter(c => c.naJanela).length;
      const qtdVip = todas.filter(c => c.visitas >= 2).length;
      const fatTot = todas.reduce((s, c) => s + c.total, 0);

      const q = crmBusca.trim().toLowerCase();
      const filtradas = todas.filter(c => {
        if (crmFiltro === "retorno" && !c.naJanela) return false;
        if (crmFiltro === "vip" && c.visitas < 2) return false;
        if (q && !c.nome.toLowerCase().includes(q) && !c.zap.includes(q)) return false;
        return true;
      });

      const linkCli = linkPublicoSalao();
      app.innerHTML = `
        <div class="live-kpis">
          <div class="lkpi"><span>Clientes únicas</span><b>${todas.length}</b><small>histórico real</small></div>
          <div class="lkpi now"><span>Hora de voltar</span><b>${qtdRet}</b><small>21 a 45 dias atrás</small></div>
          <div class="lkpi ok"><span>Recorrentes</span><b>${qtdVip}</b><small>2+ atendimentos</small></div>
          <div class="lkpi"><span>Total registrado</span><b>${moedaBR(fatTot)}</b><small>em agendamentos</small></div>
        </div>
        <div class="barra-topo">
          <div class="filtros">
            <button class="chip ${crmFiltro === "todas" ? "on" : ""}" data-cf="todas">Todas (${todas.length})</button>
            <button class="chip ${crmFiltro === "retorno" ? "on" : ""}" data-cf="retorno">Hora de voltar (${qtdRet})</button>
            <button class="chip ${crmFiltro === "vip" ? "on" : ""}" data-cf="vip">Recorrentes (${qtdVip})</button>
          </div>
        </div>
        <input class="crm-busca" id="crmBusca" placeholder="Buscar cliente por nome ou WhatsApp…" value="${esc(crmBusca)}">
        ${filtradas.length ? filtradas.map(c => {
          const msg = `Oi, ${c.nome}! Tudo bem? Aqui é do ${CFG.nome}. Vi que já faz ${c.dias > 0 ? c.dias + " dias" : "um tempinho"} do seu último atendimento (${c.ultimoServ}). Quer já garantir seu próximo horário pela minha agenda? ${linkCli}`;
          const diaTxtC = c.dias === 0 ? "Hoje" : c.dias < 0 ? `Agendada em ${Math.abs(c.dias)}d` : `Há ${c.dias} dias`;
          return `<div class="cli-card ${c.naJanela ? "retorno" : ""}">
            <div class="cli-top">
              <div>
                <div class="cli-nome">${esc(c.nome)}</div>
                <div class="cli-meta">${esc(c.ultimoServ)} · Último em ${c.ultimaData ? A.dataBR(c.ultimaData) : "—"} (${diaTxtC})</div>
              </div>
              <div class="cli-tags">
                ${c.naJanela ? `<span class="cli-tag ret">Janela de retorno</span>` : ""}
                <span class="cli-tag">${c.visitas}x · ${moedaBR(c.total)}</span>
              </div>
            </div>
            ${c.zap ? `<div class="slot-acoes"><a class="btn zap" href="https://wa.me/${esc(c.zap)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Chamar no WhatsApp</a></div>` : ""}
          </div>`;
        }).join("") : `<p class="vazio">${todas.length ? "Nenhuma cliente nesse filtro." : "Assim que as primeiras clientes agendarem, a carteira completa aparece automaticamente aqui."}</p>`}
      `;
      $$("[data-cf]").forEach(b => b.onclick = () => { crmFiltro = b.dataset.cf; desenharClientes(); });
      const inp = $("#crmBusca");
      if (inp) inp.oninput = () => { crmBusca = inp.value; desenharClientes(); const el = $("#crmBusca"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
    }

    // ============================================================
    //  ABA DIVULGAR & QR CODE (BIO, WHATSAPP BUSINESS E PLAQUINHA)
    // ============================================================
    function desenharDivulgar() {
      const linkCli = linkPublicoSalao();
      const pct = Number(CFG.agenda && CFG.agenda.sinalPercentual || 0);
      const prazo = Number(CFG.agenda && CFG.agenda.horasCancelamento !== undefined ? CFG.agenda.horasCancelamento : 24);
      const qr = typeof A.qrSVG === "function" ? A.qrSVG(linkCli) : "";
      const msgAuto = `Olá! Seja bem-vinda ao ${CFG.nome}.\n\nPara escolher sua cor, ver valores e garantir seu horário em tempo real, acesse minha Agenda Online:\n${linkCli}${pct ? `\n\nA reserva do horário é confirmada com taxa Pix de ${pct}% (abatida do valor total). Cancelamentos gratuitos até ${prazo}h antes.` : ""}`;

      app.innerHTML = `
        <div class="qr-box">
          <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--rose-d);margin-bottom:6px;">Divulgação Profissional do Seu Salão</div>
          <h2 style="margin-bottom:14px;">Link da Bio &amp; Plaquinha QR da Bancada</h2>
          <div class="qr-grid">
            <div class="qr-svg">${qr}</div>
            <div>
              <p class="sub" style="margin-bottom:10px;">Coloque esse link na bio do Instagram e imprima a plaquinha com QR Code para deixar na mesa — a cliente escaneia e já marca a próxima manutenção ali mesmo!</p>
              <div style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:12.5px;font-weight:700;word-break:break-all;margin-bottom:12px;">${esc(linkCli)}</div>
              <div class="slot-acoes">
                <button class="btn" id="dvCopiarLink">Copiar link da bio</button>
                <button class="btn sec" id="dvImprimir">Imprimir Plaquinha QR</button>
                <a class="btn zap" href="https://wa.me/?text=${encodeURIComponent(msgAuto)}" target="_blank" rel="noopener">Enviar no WhatsApp</a>
              </div>
            </div>
          </div>
        </div>
        <div class="qr-box">
          <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--rose-d);margin-bottom:6px;">Economize Horas no Atendimento</div>
          <h3 style="margin-top:0;">Mensagem Pronta para WhatsApp Business</h3>
          <p class="sub">Copie e cole na "Mensagem de Saudação" do seu WhatsApp Business para toda cliente já agendar sozinha:</p>
          <div class="msg-pre">${esc(msgAuto)}</div>
          <button class="btn sec" id="dvCopiarMsg">Copiar mensagem pronta</button>
        </div>
      `;
      $("#dvCopiarLink").onclick = () => { navigator.clipboard.writeText(linkCli); toast("Link da bio copiado!"); };
      $("#dvCopiarMsg").onclick = () => { navigator.clipboard.writeText(msgAuto); toast("Mensagem copiada!"); };
      $("#dvImprimir").onclick = () => {
        const w = window.open("", "_blank", "width=560,height=740");
        if (!w) return toast("Permita pop-ups para imprimir a plaquinha.");
        w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Plaquinha ${esc(CFG.nome)}</title>
          <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet">
          <style>body{margin:0;background:#FBF5EF;font-family:'Plus Jakarta Sans',sans-serif;display:grid;place-items:center;min-height:100vh;color:#2B1F1B;}
          .placa{width:380px;background:#FFFDFB;border:2px solid #E5C7BC;border-radius:28px;padding:34px 28px;text-align:center;box-shadow:0 20px 50px rgba(43,31,27,.1);}
          .k{font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#9B5246;margin-bottom:8px;}
          h1{font-family:'Cormorant Garamond',serif;font-size:34px;font-weight:600;margin:0 0 8px;line-height:1.05;}
          p{font-size:13px;color:#66524B;margin:0 0 20px;line-height:1.5;}
          .qr{width:210px;height:210px;margin:0 auto 18px;padding:10px;background:#fff;border:1px solid #EADBD2;border-radius:18px;}
          .qr svg{width:100%;height:100%;display:block;}
          .regra{background:#F5E3DC;color:#9B5246;font-size:11.5px;font-weight:700;padding:8px 14px;border-radius:999px;display:inline-block;margin-bottom:12px;}
          .url{font-size:10.5px;color:#867169;word-break:break-all;}
          @media print{body{background:#fff;}.placa{box-shadow:none;}}</style></head>
          <body><div class="placa"><div class="k">Agenda Online Oficial</div><h1>${esc(CFG.nome)}</h1>
          <p>Aponte a câmera do celular para testar sua cor no Provador de Unhas e garantir seu próximo horário.</p>
          <div class="qr">${qr}</div>
          ${pct ? `<div class="regra">Reserva Pix ${pct}% · Horário 100% garantido</div>` : ""}
          <div class="url">${esc(linkCli)}</div></div>
          <script>setTimeout(()=>window.print(),350);<\/script></body></html>`);
        w.document.close();
      };
    }

    function desenhar() {
      const hoje = new Date(); const isoHoje = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
      const vis = lista.filter(r => r.data >= isoHoje && (verTodas || ["aguardando_sinal", "confirmado"].includes(situacao(r))))
        .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
      const pend = lista.filter(r => situacao(r) === "aguardando_sinal").length;
      let html = `${A.modoTeste() ? `<div class="modo-teste">Modo teste: as reservas ficam só neste aparelho. Para valer de verdade, ligue a planilha (veja COMO-LIGAR).</div>` : ""}
        <div class="barra-topo"><h2 style="margin:0">Agenda ${pend ? `<small class="leve">· ${pend} esperando sinal</small>` : ""}</h2>
        <div class="filtros"><button class="chip ${verTodas ? "on" : ""}" id="todas">Mostrar canceladas</button><button class="chip" id="atualizar">↻ Atualizar</button></div></div>
        ${devolverHTML()}
        ${form ? formHTML() : `<div class="acoes-topo"><button class="btn" id="novo-cli">+ Novo horário</button><button class="btn sec" id="novo-blq">Bloquear horário</button></div>`}`;
      if (!vis.length) html += `<p class="vazio">Nenhum agendamento por enquanto.</p>`;
      let dia = "";
      vis.forEach(r => {
        if (r.data !== dia) { dia = r.data; html += `<div class="dia-grupo">${diaTxt(dia)}</div>`; }
        const s = situacao(r), fim = (() => { const [h, m] = r.hora.split(":").map(Number), t = h * 60 + m + Number(r.duracao); return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; })();
        const blq = r.tipo === "bloqueio";
        if (blq) {
          html += `<div class="reserva bloqueio ${cancelada(s) ? "apagada" : ""}">
            <div class="top"><span class="hora-g">${esc(r.hora)}–${fim}</span><span class="selo cancelado">Bloqueado</span></div>
            <div><b>${esc(r.nome)}</b></div>
            ${!cancelada(s) ? `<div class="botoes"><button class="btn ghost" data-cancelar="${esc(r.id)}">Liberar esse horário</button></div>` : ""}</div>`;
          return;
        }
        html += `<div class="reserva ${cancelada(s) || s === "expirado" ? "apagada" : ""}">
          <div class="top"><span class="hora-g">${esc(r.hora)}–${fim}</span><span class="selo ${s}">${SELO[s]}</span></div>
          <div><b>${esc(r.nome)}</b>${r.whatsapp ? ` · <a href="https://wa.me/${esc(r.whatsapp)}" target="_blank" rel="noopener">${esc(r.whatsapp)}</a>` : ""} · código ${esc(r.id)}</div>
          <div class="serv">${esc(r.servico)}</div>
          <div class="serv">${Number(r.valor) ? `Valor aprox. ${CFG.moeda} ${esc(r.valor)} · ` : ""}${Number(r.sinal) ? `sinal ${CFG.moeda} ${esc(r.sinal)}` : "lançado pelo salão"}${s === "aguardando_sinal" ? ` · guardado até ${new Date(Number(r.expira)).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : ""}</div>
          ${r.obs ? `<div class="obs">Obs.: ${esc(r.obs)}</div>` : ""}
          ${s === "cancelado_cliente" && Number(r.sinal) && DEVOL[r.devolucao] ? `<div class="serv"><b>${DEVOL[r.devolucao]}</b></div>` : ""}
          <div class="botoes">
            ${s === "aguardando_sinal" || s === "expirado" ? `<button class="btn zap" data-confirmar="${esc(r.id)}">Confirmar sinal Pix</button>` : ""}
            ${s === "confirmado" && r.whatsapp ? `<button class="btn sec" data-avisar="${esc(r.id)}">Mandar confirmação${Number(r.sinal) ? " de novo" : ""}</button>` : ""}
            ${!cancelada(s) ? `<button class="btn ghost" data-cancelar="${esc(r.id)}">Cancelar</button>` : ""}
          </div></div>`;
      });
      app.innerHTML = html;
      $("#todas").onclick = () => { verTodas = !verTodas; desenhar(); };
      const nc = $("#novo-cli"), nb = $("#novo-blq");
      if (nc) nc.onclick = () => { form = "cliente"; desenhar(); $("#n-nome").focus(); };
      if (nb) nb.onclick = () => { form = "bloqueio"; desenhar(); };
      if (form) ligarForm();
      $("#atualizar").onclick = () => carregar(false);
      ligarAcoesComuns();
    }
    // clientes que desmarcaram com antecedência: o salão precisa devolver o sinal
    function devolverHTML() {
      const l = lista.filter(r => r.devolucao === "pendente");
      if (!l.length) return "";
      return `<div class="devolver"><h3>Sinal para devolver</h3>
        <p class="sub">Estas clientes desmarcaram com antecedência. Devolva pelo app do banco: <b>Pix › o Pix que ela pagou › Devolver</b>. O dinheiro volta para a mesma conta. Depois toque em "Já devolvi".</p>
        ${l.map(r => `<div class="devolver-item"><div><b>${esc(r.nome)}</b> · <b>${CFG.moeda} ${esc(r.sinal)}</b><small>${diaTxt(r.data)} às ${esc(r.hora)} · código ${esc(r.id)}${r.whatsapp ? ` · <a href="https://wa.me/${esc(r.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</small></div>
          <button class="btn sec" data-devolvido="${esc(r.id)}">Já devolvi</button></div>`).join("")}</div>`;
    }
    // ---------- lançar horário pelo salão (Prit, telefone, WhatsApp, bloqueio) ----------
    const DURS = [30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300];
    const durTxt = m => m < 60 ? m + " min" : Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : "");
    function formHTML() {
      const hoje = new Date(), iso = ultDia || `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
      if (form === "bloqueio") return `<div class="novo"><h3>Bloquear horário</h3>
        <p class="sub" style="margin-top:-6px">Almoço, compromisso, curso… as clientes não vão conseguir marcar nesse intervalo.</p>
        <div class="tres"><label class="campo"><span>Dia</span><input id="n-data" type="date" value="${iso}"></label>
          <label class="campo"><span>Das</span><input id="n-hora" type="time" step="900" value="12:00"></label>
          <label class="campo"><span>Até</span><input id="n-fim" type="time" step="900" value="13:00"></label></div>
        <label class="campo"><span>Motivo (só você vê)</span><input id="n-nome" value="Bloqueado" maxlength="60"></label>
        <div class="linha-btn"><button class="btn" id="n-salvar">Bloquear</button><button class="btn ghost" id="n-fechar">Fechar</button></div></div>`;
      return `<div class="novo"><h3>Novo horário</h3>
        <p class="sub" style="margin-top:-6px">Para clientes do Prit, de telefone ou do WhatsApp. Já entra confirmado.</p>
        <label class="campo"><span>Nome da cliente *</span><input id="n-nome" maxlength="80" autocomplete="off"></label>
        <label class="campo"><span>WhatsApp <small class="leve">(opcional)</small></span><input id="n-zap" type="tel" inputmode="tel" placeholder="(69) 99999-9999"></label>
        <div class="tres"><label class="campo"><span>Dia *</span><input id="n-data" type="date" value="${iso}"></label>
          <label class="campo"><span>Início *</span><input id="n-hora" type="time" step="900"></label>
          <label class="campo"><span>Duração</span><select id="n-dur">${DURS.map(m => `<option value="${m}" ${m === 120 ? "selected" : ""}>${durTxt(m)}</option>`).join("")}</select></label></div>
        <label class="campo"><span>Serviço</span><input id="n-serv" placeholder="Ex.: Fibra · manutenção" maxlength="200"></label>
        <label class="campo"><span>Observação</span><input id="n-obs" maxlength="300"></label>
        <div class="linha-btn"><button class="btn" id="n-salvar">Salvar</button><button class="btn ghost" id="n-fechar">Fechar</button></div></div>`;
    }
    function ligarForm() {
      $("#n-fechar").onclick = () => { form = null; redesenharAtual(); };
      $("#n-salvar").onclick = () => salvarNovo(false);
    }
    async function salvarNovo(forcar) {
      const data = $("#n-data").value, hora = $("#n-hora").value, nome = $("#n-nome").value.trim();
      if (!data || !hora) return toast("Preencha o dia e o horário");
      let dados;
      if (form === "bloqueio") {
        const fim = $("#n-fim").value, m = s => s.split(":").reduce((h, x) => h * 60 + Number(x));
        if (!fim || m(fim) <= m(hora)) return toast("O horário final tem que ser depois do inicial");
        dados = { tipo: "bloqueio", data, hora, duracao: m(fim) - m(hora), nome: nome || "Bloqueado", whatsapp: "", servico: "Bloqueio", valor: 0, sinal: 0 };
      } else {
        if (!nome) return toast("Escreva o nome da cliente");
        let z = $("#n-zap").value.replace(/\D/g, ""); if (z.length === 10 || z.length === 11) z = "55" + z;
        dados = { tipo: "salao", data, hora, duracao: Number($("#n-dur").value), nome, whatsapp: z, servico: $("#n-serv").value.trim(), obs: $("#n-obs").value.trim(), valor: 0, sinal: 0 };
      }
      if (forcar) dados.forcar = true;
      const b = $("#n-salvar"); b.disabled = true;
      try {
        const r = await A.adicionar(dados, pin);
        lista.push(Object.assign({}, dados, { id: r.id, status: "confirmado", expira: 0 }));
        ultDia = data;
        toast(form === "bloqueio" ? "Horário bloqueado" : `Salvo: ${nome} · ${A.dataBR(data)} às ${hora}`);
        const f = form; form = null; redesenharAtual(); if (aba !== "aovivo") { form = f; desenhar(); }
      } catch (e) {
        b.disabled = false;
        if (/^CHOQUE/.test(e.message) && confirm(e.message.replace("CHOQUE: ", "Atenção: ") + "\n\nMarcar mesmo assim?")) return salvarNovo(true);
        if (!/^CHOQUE/.test(e.message)) toast(e.message);
      }
    }

    function trocar(r) { const i = lista.findIndex(x => x.id === r.id); if (i >= 0) lista[i] = Object.assign(lista[i], r); redesenharAtual(); }
    // abre o WhatsApp da cliente com a confirmação pronta (o salão só aperta enviar)
    function avisar(r) {
      const t = `Olá, ${r.nome}! 💅\nSeu horário no *${CFG.nome}* está *CONFIRMADO* ✅\n\n📅 ${diaTxt(r.data)} às ${r.hora}\n💳 Sinal recebido: ${CFG.moeda} ${r.sinal}\n🔖 Código: ${r.id}\n\nQualquer imprevisto, me avise por aqui. Até lá!`;
      window.open(`https://wa.me/${r.whatsapp}?text=${encodeURIComponent(t)}`, "_blank");
    }

    // ============================================================
    //  MENU (abas) e AJUSTES — o salão muda tudo pelo celular
    // ============================================================
    let aba = "aovivo", ed = null, sujo = false;
    const abas = $("#abas");
    const mostrarAbas = v => { abas.hidden = !v; $$("#abas [data-aba]").forEach(b => b.classList.toggle("on", b.dataset.aba === aba)); };
    abas.onclick = e => {
      const b = e.target.closest("[data-aba]"); if (!b) return;
      const nova = b.dataset.aba;
      if (sujo && nova !== "ajustes" && !confirm("Você mudou ajustes e não salvou. Sair sem salvar?")) return;
      if (nova === "sair") { pararAuto(); sujo = false; pin = ""; sessionStorage.removeItem(PIN_KEY); aba = "aovivo"; mostrarAbas(false); return telaEntrar(); }
      if (nova !== "ajustes") sujo = false;
      aba = nova; mostrarAbas(true); scrollTo(0, 0);
      if (aba === "ajustes") telaAjustes();
      else if (aba === "clientes") desenharClientes();
      else if (aba === "divulgar") desenharDivulgar();
      else carregar(false);
    };
    window.addEventListener("beforeunload", e => { if (sujo) { e.preventDefault(); e.returnValue = ""; } });

    const TECS = [
      ["fibra", "Fibra de vidro", "Alongamento"], ["gel_molde", "Alongamento em gel", "Tip ou molde F1"],
      ["acrilico", "Acrílico (porcelana)", "Alongamento"], ["polygel", "Polygel", "Alongamento"],
      ["banho_gel", "Banho de gel", "Blindagem na unha natural"], ["esmalte_gel", "Esmaltação em gel", "Na unha natural"],
      ["tradicional", "Esmaltação comum", "Esmalte tradicional"]
    ];
    const COMPS = [["curto", "Curto"], ["medio", "Médio"], ["longo", "Longo"], ["extra", "Extra longo"]];
    const ACABS = [["brilho", "Brilho"], ["matte", "Matte (fosco)"], ["cromado", "Cromado / espelhado"], ["perolado", "Perolado"], ["glitter", "Glitter"], ["olho_de_gato", "Olho de gato"], ["holografico", "Holográfico / aurora"]];
    const DECS = [["francesinha", "Francesinha"], ["baby_boomer", "Baby boomer"], ["ombre", "Degradê (ombré)"], ["meia_lua", "Meia-lua"], ["marmore", "Marmorizada"], ["linhas", "Linhas finas"], ["poa", "Poá (bolinhas)"], ["coracoes", "Coração"], ["floral", "Florzinha"], ["encapsulada", "Encapsulada (foil)"]];
    const SEMANA = [["dom", "Domingo"], ["seg", "Segunda"], ["ter", "Terça"], ["qua", "Quarta"], ["qui", "Quinta"], ["sex", "Sexta"], ["sab", "Sábado"]];
    const CORES = ["#B86B5E", "#9B5246", "#C5A07D", "#2B1F1B", "#BD6E7B", "#8E5BA8", "#2C6E4D"];
    const copia = o => JSON.parse(JSON.stringify(o == null ? null : o));
    const pz = (o, k, d) => (o && o[k] !== undefined ? o[k] : d);

    function montarEd() {
      const ag = CFG.agenda || {};
      const pt = (o, def) => Object.assign({ preco: 0, tempo: 0 }, def || {}, o || {});
      ed = {
        nome: CFG.nome || "", slogan: CFG.slogan || "", cidade: CFG.cidade || "", whatsapp: CFG.whatsapp || "", cor: CFG.cor || "#BD6E7B",
        tecnicas: copia(CFG.tecnicas || {}),
        servicos: {
          aplicacao: Object.assign({ fator: 1, add: 0, tFator: 1, tAdd: 0 }, copia(pz(CFG.servicos, "aplicacao"))),
          manutencao: Object.assign({ fator: .75, add: 0, tFator: 1, tAdd: 0 }, copia(pz(CFG.servicos, "manutencao"))),
          remocao: Object.assign({ fator: 1, add: 30, tFator: 1, tAdd: 30 }, copia(pz(CFG.servicos, "remocao")))
        },
        comprimentos: {}, acabamentos: {}, decoracoes: { nenhum: { preco: 0, tempo: 0 } }, pedrarias: pt(CFG.pedrarias),
        agenda: {
          sinalPercentual: pz(ag, "sinalPercentual", 30), minutosParaPagar: pz(ag, "minutosParaPagar", 30), diasAFrente: pz(ag, "diasAFrente", 30),
          intervalo: pz(ag, "intervalo", 30), antecedenciaMinutos: pz(ag, "antecedenciaMinutos", 120),
          horasCancelamento: pz(ag, "horasCancelamento", 24), toleranciaAtraso: pz(ag, "toleranciaAtraso", 15), regrasExtras: pz(ag, "regrasExtras", ""),
          horarios: {}, folgas: copia(ag.folgas || []), pix: Object.assign({ chave: "", nome: "", cidade: "" }, copia(ag.pix || {}))
        }
      };
      COMPS.forEach(([k]) => ed.comprimentos[k] = pt(pz(CFG.comprimentos, k)));
      ACABS.forEach(([k]) => ed.acabamentos[k] = pt(pz(CFG.acabamentos, k)));
      DECS.forEach(([k]) => ed.decoracoes[k] = pt(pz(CFG.decoracoes, k)));
      SEMANA.forEach(([k]) => ed.agenda.horarios[k] = copia((ag.horarios || {})[k] || []));
      sujo = false;
    }

    const num = (k, v, extra = "") => `<input type="number" inputmode="decimal" min="0" step="any" data-k="${k}" value="${esc(v)}" ${extra}>`;
    const linhaPT = (k, nome, sub, o, porUnha) => `<div class="aj-linha"><div class="aj-nome"><b>${nome}</b>${sub ? `<small>${sub}</small>` : ""}</div>
      <label class="aj-n"><span>R$${porUnha ? "/unha" : ""}</span>${num(k + ".preco", o.preco)}</label>
      <label class="aj-n"><span>min</span>${num(k + ".tempo", o.tempo)}</label></div>`;
    const sec = (id, titulo, desc, corpo, aberto) => `<details class="aj-sec" data-sec="${id}" ${aberto ? "open" : ""}><summary><b>${titulo}</b><small>${desc}</small></summary><div class="aj-corpo">${corpo}</div></details>`;

    function horariosHTML() {
      return SEMANA.map(([k, nome]) => {
        const l = ed.agenda.horarios[k] || [];
        return `<div class="aj-dia"><div class="aj-dia-top"><b>${nome}</b>
          <button type="button" class="aj-sw ${l.length ? "on" : ""}" data-dia="${k}" aria-label="Abrir ou fechar ${nome}"><i></i></button><span class="aj-estado">${l.length ? "Aberto" : "Fechado"}</span></div>
          ${l.map((f, i) => { const [a, b] = f.split("-"); return `<div class="aj-faixa"><input type="time" data-faixa="${k}.${i}.0" value="${a}"><span>até</span><input type="time" data-faixa="${k}.${i}.1" value="${b}"><button type="button" class="aj-x" data-tirar="${k}.${i}" aria-label="Tirar">×</button></div>`; }).join("")}
          ${l.length ? `<button type="button" class="aj-mais" data-faixa-mais="${k}">＋ intervalo (ex.: depois do almoço)</button>` : ""}</div>`;
      }).join("");
    }
    function folgasHTML() {
      const l = ed.agenda.folgas.slice().sort();
      return `${l.length ? l.map(d => `<span class="aj-folga">${A.dataBR(d)}<button type="button" data-folga-tirar="${d}" aria-label="Tirar">×</button></span>`).join("") : `<p class="sub">Nenhum dia fechado marcado.</p>`}
        <div class="aj-faixa"><input type="date" id="folga-nova"><button type="button" class="btn sec" id="folga-add">Adicionar</button></div>`;
    }

    let tipoPix = "";
    const adivinhaTipo = c => { c = String(c || "").trim(); return c.startsWith("+") ? "celular" : c.includes("@") ? "email" : /^[\d.\-\/]+$/.test(c) ? "cpf" : c ? "aleatoria" : "celular"; };
    function telaAjustes() {
      if (!ed) montarEd();
      if (!tipoPix) tipoPix = adivinhaTipo(ed.agenda.pix.chave);
      const e = ed, ag = e.agenda, sv = e.servicos;
      app.innerHTML = `<div class="aj">
        <h2>Ajustes do salão</h2><p class="sub">Mude aqui e toque em <b>Salvar</b>. As clientes veem na hora.</p>
        ${sec("salao", "Salão", "Nome, WhatsApp, cidade e cor", `
          <label class="campo"><span>Nome do salão</span><input data-k="nome" value="${esc(e.nome)}" maxlength="40"></label>
          <label class="campo"><span>Frase de baixo do nome</span><input data-k="slogan" value="${esc(e.slogan)}" maxlength="60"></label>
          <label class="campo"><span>Cidade</span><input data-k="cidade" value="${esc(e.cidade)}" maxlength="40" placeholder="Ex.: Buritis-RO"></label>
          <label class="campo"><span>WhatsApp do salão (com DDD)</span><input data-k="whatsapp" type="tel" inputmode="tel" value="${esc(e.whatsapp)}" placeholder="69 99999-9999"></label>
          <div class="campo"><span>Cor principal do app</span><div class="aj-cores">${CORES.map(c => `<button type="button" class="aj-cor ${c === e.cor ? "on" : ""}" data-cor="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join("")}
            <label class="aj-cor aj-cor-livre" title="Escolher outra cor"><input type="color" data-k="cor" value="${esc(e.cor)}">＋</label></div></div>`, true)}
        ${sec("servicos", "Serviços e preços", "Ligue o que o salão faz e ponha preço e tempo", `
          ${TECS.map(([k, nome, sub]) => { const o = e.tecnicas[k]; return `<div class="aj-linha aj-tec ${o ? "" : "off"}"><button type="button" class="aj-sw ${o ? "on" : ""}" data-tec="${k}" aria-label="Ligar ${nome}"><i></i></button>
            <div class="aj-nome"><b>${nome}</b><small>${sub}</small></div>
            ${o ? `<label class="aj-n"><span>R$</span>${num("tecnicas." + k + ".preco", o.preco)}</label><label class="aj-n"><span>min</span>${num("tecnicas." + k + ".tempo", o.tempo)}</label>` : `<span class="aj-desl">não faz</span>`}</div>`; }).join("")}
          <h3>Manutenção</h3>
          <div class="aj-linha"><div class="aj-nome"><b>Preço da manutenção</b><small>% do preço da aplicação. 75% de R$ 160 = R$ 120</small></div><label class="aj-n"><span>%</span>${num("servicos.manutencao.fator%", Math.round(sv.manutencao.fator * 100))}</label></div>
          <div class="aj-linha"><div class="aj-nome"><b>Tempo da manutenção</b><small>% do tempo da aplicação</small></div><label class="aj-n"><span>%</span>${num("servicos.manutencao.tFator%", Math.round(sv.manutencao.tFator * 100))}</label></div>
          <h3>Remoção</h3>
          <div class="aj-linha"><div class="aj-nome"><b>Tirar o alongamento antigo</b><small>Somado quando a cliente escolhe "Remoção + nova"</small></div>
            <label class="aj-n"><span>+R$</span>${num("servicos.remocao.add", sv.remocao.add)}</label><label class="aj-n"><span>+min</span>${num("servicos.remocao.tAdd", sv.remocao.tAdd)}</label></div>`)}
        ${sec("extras", "Adicionais", "Comprimento, acabamento, decoração e pedrarias", `
          <p class="sub">Comprimento: valor somado no total. Os outros: valor <b>por unha</b>. Deixe 0 para não cobrar.</p>
          <h3>Comprimento</h3>${COMPS.map(([k, n]) => linhaPT("comprimentos." + k, n, "", e.comprimentos[k])).join("")}
          <h3>Acabamento</h3>${ACABS.map(([k, n]) => linhaPT("acabamentos." + k, n, "", e.acabamentos[k], true)).join("")}
          <h3>Decoração</h3>${DECS.map(([k, n]) => linhaPT("decoracoes." + k, n, "", e.decoracoes[k], true)).join("")}
          <h3>Pedrarias</h3>${linhaPT("pedrarias", "Pedraria", "Strass, pérolas, charms", e.pedrarias, true)}`)}
        ${sec("horarios", "Horários de atendimento", "Dias e horas em que a cliente pode marcar", `<div id="aj-horarios">${horariosHTML()}</div>`)}
        ${sec("folgas", "Dias fechados", "Feriados, férias, folgas", `<div id="aj-folgas">${folgasHTML()}</div>`)}
        ${sec("agenda", "Regras da agenda", "Sinal, cancelamento, atraso e regras para a cliente", `
          <div class="aj-linha"><div class="aj-nome"><b>Sinal para garantir o horário</b><small>% do valor, pago no Pix</small></div><label class="aj-n"><span>%</span>${num("agenda.sinalPercentual", ag.sinalPercentual, 'max="100"')}</label></div>
          <div class="aj-linha"><div class="aj-nome"><b>Tempo para pagar o sinal</b><small>Depois disso o horário volta a ficar livre</small></div><label class="aj-n"><span>min</span>${num("agenda.minutosParaPagar", ag.minutosParaPagar)}</label></div>
          <div class="aj-linha"><div class="aj-nome"><b>Agenda aberta para</b><small>Quantos dias para a frente a cliente vê</small></div><label class="aj-n"><span>dias</span>${num("agenda.diasAFrente", ag.diasAFrente)}</label></div>
          <div class="aj-linha"><div class="aj-nome"><b>Horários de quanto em quanto</b><small>Ex.: 30 = 9:00, 9:30, 10:00…</small></div><label class="aj-n"><span>min</span>${num("agenda.intervalo", ag.intervalo)}</label></div>
          <div class="aj-linha"><div class="aj-nome"><b>Antecedência mínima</b><small>Para marcar no mesmo dia</small></div><label class="aj-n"><span>horas</span>${num("agenda.antecedenciaMinutos/60", +(ag.antecedenciaMinutos / 60).toFixed(2))}</label></div>
          <h3>Regras para a cliente</h3>
          <p class="sub">A cliente precisa marcar "Li e aceito" antes de reservar. O texto é montado sozinho com base no Código de Defesa do Consumidor, no Código Civil e na LGPD. É um modelo: se quiser, peça para um advogado conferir.</p>
          <div class="aj-linha"><div class="aj-nome"><b>Cancelamento com devolução do sinal</b><small>Cancelou com mais antecedência que isso: o sinal volta</small></div><label class="aj-n"><span>horas</span>${num("agenda.horasCancelamento", ag.horasCancelamento)}</label></div>
          <div class="aj-linha"><div class="aj-nome"><b>Tolerância de atraso</b><small>0 para não mostrar essa regra</small></div><label class="aj-n"><span>min</span>${num("agenda.toleranciaAtraso", ag.toleranciaAtraso)}</label></div>
          <label class="campo"><span>Regras extras do salão <small class="leve">(uma por linha)</small></span><textarea data-k="agenda.regrasExtras" rows="4" maxlength="1500" placeholder="Ex.: Não atendemos acompanhantes.&#10;Retoque grátis em até 3 dias se descolar.">${esc(ag.regrasExtras)}</textarea></label>
          <a class="link" href="index.html" target="_blank" rel="noopener" style="font-size:13px">Ver como a cliente vê ↗ (menu › Regras e privacidade)</a>`)}
        ${sec("pix", "Pix do sinal", "Para onde vai o dinheiro do sinal", `
          <div class="campo"><span>Tipo da chave</span><div class="aj-tipos">${[["celular", "Celular"], ["cpf", "CPF/CNPJ"], ["email", "E-mail"], ["aleatoria", "Aleatória"]].map(([k, n]) => `<button type="button" class="chip ${tipoPix === k ? "on" : ""}" data-tipo-pix="${k}">${n}</button>`).join("")}</div></div>
          <label class="campo"><span>Chave Pix</span><input data-k="agenda.pix.chave" value="${esc(tipoPix === "celular" ? String(ag.pix.chave).replace(/^\+55/, "") : ag.pix.chave)}" placeholder="${{ celular: "69 99999-9999", cpf: "Só os números", email: "nome@email.com", aleatoria: "Cole a chave aleatória" }[tipoPix]}"></label>
          <label class="campo"><span>Nome de quem recebe</span><input data-k="agenda.pix.nome" value="${esc(ag.pix.nome)}" maxlength="25"></label>
          <label class="campo"><span>Cidade</span><input data-k="agenda.pix.cidade" value="${esc(ag.pix.cidade)}" maxlength="15"></label>`)}
        ${sec("senha", "Senha do painel", "Trocar a senha de entrada", A.modoTeste() ? `<p class="sub">No modo teste a senha é sempre 1234.</p>` : `
          <label class="campo"><span>Senha nova</span><input id="s-nova" type="password" autocomplete="new-password"></label>
          <label class="campo"><span>Repita a senha nova</span><input id="s-rep" type="password" autocomplete="new-password"></label>
          <button type="button" class="btn sec full" id="s-trocar">Trocar senha</button>`)}
        <div class="aj-salvar"><button class="btn full" id="aj-salvar">Salvar ajustes</button></div>
      </div>`;
      ligarAjustes();
    }

    function marcar() { sujo = true; const b = $("#aj-salvar"); if (b) { b.textContent = "Salvar ajustes •"; b.classList.add("pulsa"); } }
    function pintarCor(c) {
      const m = /^#?([0-9a-f]{6})$/i.exec(c || ""); if (!m) return;
      const n = parseInt(m[1], 16), rgb = [n >> 16, (n >> 8) & 255, n & 255];
      const mix = (b, t) => "#" + rgb.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
      const r = document.documentElement.style;
      r.setProperty("--rose", c); r.setProperty("--rose-d", mix([40, 20, 25], .28)); r.setProperty("--rose-l", mix([255, 255, 255], .82));
    }
    function definir(k, v) {
      let div = 1, pct = false;
      if (k.endsWith("%")) { pct = true; k = k.slice(0, -1); }
      if (k.endsWith("/60")) { div = 1 / 60; k = k.slice(0, -3); }
      const partes = k.split("."); let o = ed;
      partes.slice(0, -1).forEach(p => { o[p] = o[p] || {}; o = o[p]; });
      const ult = partes[partes.length - 1];
      if (typeof v === "number") v = pct ? v / 100 : div !== 1 ? Math.round(v / div) : v;
      o[ult] = v;
    }

    function ligarAjustes() {
      const caixa = $(".aj");
      caixa.addEventListener("input", ev => {
        const el = ev.target;
        if (el.dataset.k) {
          const v = el.type === "number" ? Math.max(0, Number(String(el.value).replace(",", ".")) || 0) : el.value;
          definir(el.dataset.k, v); marcar();
          if (el.dataset.k === "cor") { pintarCor(el.value); $$(".aj-cor").forEach(b => b.classList.remove("on")); }
        }
        if (el.dataset.faixa) {
          const [d, i, j] = el.dataset.faixa.split("."), f = ed.agenda.horarios[d][+i].split("-");
          f[+j] = el.value; ed.agenda.horarios[d][+i] = f.join("-"); marcar();
        }
      });
      caixa.addEventListener("click", ev => {
        const t = ev.target.closest("button"); if (!t) return;
        if (t.dataset.cor) { ed.cor = t.dataset.cor; pintarCor(ed.cor); $$(".aj-cor").forEach(b => b.classList.toggle("on", b === t)); marcar(); }
        else if (t.dataset.tec) {
          const k = t.dataset.tec;
          if (ed.tecnicas[k]) {
            if (Object.keys(ed.tecnicas).length === 1) return toast("Deixe pelo menos um serviço ligado");
            delete ed.tecnicas[k];
          } else ed.tecnicas[k] = { preco: 100, tempo: 90 };
          marcar(); redesenhar("servicos");
        }
        else if (t.dataset.dia) { const k = t.dataset.dia; ed.agenda.horarios[k] = ed.agenda.horarios[k].length ? [] : ["09:00-18:00"]; marcar(); horarios(); }
        else if (t.dataset.faixaMais) { const l = ed.agenda.horarios[t.dataset.faixaMais], ult = (l[l.length - 1] || "08:00-12:00").split("-")[1]; l.push(`${ult}-${ult < "18:00" ? "18:00" : "21:00"}`); marcar(); horarios(); }
        else if (t.dataset.tirar) { const [d, i] = t.dataset.tirar.split("."); ed.agenda.horarios[d].splice(+i, 1); marcar(); horarios(); }
        else if (t.dataset.folgaTirar) { ed.agenda.folgas = ed.agenda.folgas.filter(x => x !== t.dataset.folgaTirar); marcar(); folgas(); }
        else if (t.id === "folga-add") { const v = $("#folga-nova").value; if (!v) return toast("Escolha o dia"); if (!ed.agenda.folgas.includes(v)) ed.agenda.folgas.push(v); marcar(); folgas(); }
        else if (t.dataset.tipoPix) { tipoPix = t.dataset.tipoPix; marcar(); redesenhar("pix"); }
        else if (t.id === "s-trocar") trocarSenha(t);
        else if (t.id === "aj-salvar") salvarAjustes(t);
      });
    }
    const horarios = () => { $("#aj-horarios").innerHTML = horariosHTML(); };
    const folgas = () => { $("#aj-folgas").innerHTML = folgasHTML(); };
    function redesenhar(id) {
      const abertos = $$(".aj-sec[open]").map(d => d.dataset.sec), y = scrollY;
      const s = sujo; telaAjustes(); if (s) marcar();
      $$(".aj-sec").forEach(d => d.open = abertos.includes(d.dataset.sec) || d.dataset.sec === id);
      scrollTo(0, y);
    }

    function validar() {
      const e = ed;
      if (!e.nome.trim()) return "Escreva o nome do salão";
      let z = String(e.whatsapp).replace(/\D/g, ""); if (z.length === 10 || z.length === 11) z = "55" + z;
      if (z && z.length < 12) return "Confira o WhatsApp (com DDD)";
      e.whatsapp = z;
      for (const [d, nome] of SEMANA) for (const f of e.agenda.horarios[d]) {
        const [a, b] = f.split("-"); if (!a || !b || b <= a) return `${nome}: o horário final tem que ser depois do inicial`;
      }
      if (e.agenda.sinalPercentual > 100) return "O sinal não pode passar de 100%";
      if (!e.agenda.intervalo || e.agenda.intervalo < 5) return "Os horários precisam ser de pelo menos 5 em 5 minutos";
      let ch = String(e.agenda.pix.chave || "").trim(), so = ch.replace(/\D/g, "");
      if (ch) {
        if (tipoPix === "celular") { if (so.length >= 12 && so.startsWith("55")) so = so.slice(2); if (so.length < 10 || so.length > 11) return "Pix: confira o celular (DDD + número)"; ch = "+55" + so; }
        else if (tipoPix === "cpf") { if (so.length !== 11 && so.length !== 14) return "Pix: CPF tem 11 números e CNPJ tem 14"; ch = so; }
        else if (tipoPix === "email" && !/^\S+@\S+\.\S+$/.test(ch)) return "Pix: confira o e-mail";
      }
      e.agenda.pix.chave = ch;
      return "";
    }
    async function salvarAjustes(b) {
      const erro = validar(); if (erro) return toast(erro);
      b.disabled = true; b.textContent = "Salvando…";
      const cfg = copia(ed);
      try {
        await A.salvarConfig(cfg, pin);
        try { localStorage.setItem(SLUG ? ("salao-config:multi:" + SLUG) : ("salao-config:" + (CFG.agenda.url || "teste")), JSON.stringify(cfg)); } catch (x) {}
        // passa a valer neste painel também
        Object.assign(CFG, { nome: cfg.nome, slogan: cfg.slogan, cidade: cfg.cidade, whatsapp: cfg.whatsapp, cor: cfg.cor, tecnicas: cfg.tecnicas, servicos: cfg.servicos, comprimentos: cfg.comprimentos, acabamentos: cfg.acabamentos, decoracoes: cfg.decoracoes, pedrarias: cfg.pedrarias });
        Object.assign(CFG.agenda, cfg.agenda); Object.assign(A.cfg, cfg.agenda);
        document.getElementById("nome").textContent = CFG.nome;
        sujo = false; b.classList.remove("pulsa"); b.textContent = "Salvo ✓";
        toast("Ajustes salvos! As clientes já veem as mudanças.");
        setTimeout(() => { if (!sujo && b.isConnected) { b.textContent = "Salvar ajustes"; b.disabled = false; } }, 1800);
      } catch (x) { b.disabled = false; b.textContent = "Salvar ajustes •"; toast(x.message === "Senha errada" ? "Sua senha mudou. Saia e entre de novo." : "Não consegui salvar: " + x.message); }
    }
    async function trocarSenha(b) {
      const n = $("#s-nova").value.trim(), r = $("#s-rep").value.trim();
      if (n.length < 4) return toast("A senha precisa ter pelo menos 4 caracteres");
      if (n !== r) return toast("As duas senhas não estão iguais");
      b.disabled = true;
      try { await A.trocarSenha(n, pin); pin = n; sessionStorage.setItem(PIN_KEY, pin); $("#s-nova").value = $("#s-rep").value = ""; toast("Senha trocada ✓ Use a nova da próxima vez."); }
      catch (x) { toast(x.message); }
      b.disabled = false;
    }

    if (pin) carregar(); else telaEntrar();
  })();
