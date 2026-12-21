// ============================================================
//  AGENDA ONLINE — horários, reserva, sinal Pix (QR Code) e
//  conversa com a planilha do salão (Google Apps Script, grátis).
//  Sem link da planilha configurado, funciona em "modo teste"
//  (as reservas ficam só neste aparelho).
// ============================================================
(function () {
  "use strict";
  const CFG = window.SALAO || {};
  const AG = Object.assign({
    url: "", sinalPercentual: 30, minutosParaPagar: 30, diasAFrente: 30, intervalo: 30,
    antecedenciaMinutos: 120, horarios: {}, folgas: [], pix: {}
  }, CFG.agenda || {});
  const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
  const DIAS_NOME = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  const pad = n => String(n).padStart(2, "0");
  const dataISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const min2hora = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const hora2min = h => { const [a, b] = h.split(":").map(Number); return a * 60 + (b || 0); };
  const dataBR = iso => iso.split("-").reverse().join("/");

  // ---------- dias e horários ----------
  function diasAbertos() {
    const out = [], hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    for (let k = 0; k <= AG.diasAFrente; k++) {
      const d = new Date(hoje); d.setDate(hoje.getDate() + k);
      const iso = dataISO(d), faixas = AG.horarios[DIAS_SEMANA[d.getDay()]] || [];
      if (!faixas.length || AG.folgas.includes(iso)) continue;
      out.push({ iso, sem: k === 0 ? "Hoje" : k === 1 ? "Amanhã" : DIAS_NOME[d.getDay()], dia: d.getDate(), mes: MESES[d.getMonth()] });
    }
    return out;
  }
  // horários livres de um dia para um serviço de "dur" minutos, dado o que já está ocupado
  function horariosLivres(iso, dur, ocupados) {
    const d = new Date(iso + "T00:00:00");
    const faixas = AG.horarios[DIAS_SEMANA[d.getDay()]] || [];
    const agora = new Date(), ehHoje = iso === dataISO(agora);
    const minimo = ehHoje ? agora.getHours() * 60 + agora.getMinutes() + AG.antecedenciaMinutos : -1;
    const occ = (ocupados || []).map(o => [hora2min(o.inicio), hora2min(o.inicio) + Number(o.duracao)]);
    const out = [];
    faixas.forEach(f => {
      const [a, b] = f.split("-").map(hora2min);
      for (let t = a; t + dur <= b; t += AG.intervalo) {
        if (t < minimo) continue;
        if (occ.some(([x, y]) => t < y && t + dur > x)) continue;
        out.push(min2hora(t));
      }
    });
    return out;
  }
  const arredondaDur = m => Math.ceil(m / 15) * 15;

  // ---------- servidor (Supabase Multi-Salão, Planilha Google ou modo teste) ----------
  const SLUG = CFG._slug || "";
  const MS = window.MULTI_SALAO || {};
  const temSupa = !!(SLUG && MS.supabaseUrl && MS.supabaseAnonKey);
  const CHAVE_TESTE = "agenda-modo-teste";
  const lerTeste = () => { try { return JSON.parse(localStorage.getItem(CHAVE_TESTE) || "[]"); } catch (e) { return []; } };
  const gravarTeste = l => localStorage.setItem(CHAVE_TESTE, JSON.stringify(l));
  const lerMulti = () => { try { return JSON.parse(localStorage.getItem("multi-salao-local") || "{}"); } catch (e) { return {}; } };
  const gravarMulti = db => localStorage.setItem("multi-salao-local", JSON.stringify(db));
  const ativa = r => r.status === "confirmado" || (r.status === "aguardando_sinal" && Number(r.expira) > Date.now());
  const modoTeste = () => SLUG ? !temSupa : !AG.url;

  async function chamar(dados) {
    if (SLUG) {
      if (temSupa) {
        const r = await fetch(MS.supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/agenda_rpc", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": MS.supabaseAnonKey,
            "Authorization": "Bearer " + MS.supabaseAnonKey
          },
          body: JSON.stringify({ p_slug: SLUG, p_payload: dados })
        });
        const j = await r.json();
        if (!j || !j.ok) throw new Error((j && j.erro) || "Erro no servidor");
        return j;
      }
      return testeMulti(dados);
    }
    if (modoTeste()) return teste(dados);
    const r = await fetch(AG.url, { method: "POST", body: JSON.stringify(dados), headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow" });
    const j = await r.json();
    if (!j.ok) throw new Error(j.erro || "Erro no servidor");
    return j;
  }

  function testeMulti(d) {
    const db = lerMulti(), s = db[SLUG];
    if (!s) throw new Error("Salão não encontrado");
    const l = s.reservas || (s.reservas = []);
    const salvar = () => { db[SLUG] = s; gravarMulti(db); };
    if (d.acao === "config") return { ok: true, config: s.config || null };
    if (d.acao === "ocupados") return { ok: true, ocupados: l.filter(r => r.data === d.data && ativa(r)).map(r => ({ inicio: r.hora, duracao: r.duracao })) };
    if (d.acao === "reservar") {
      const ini = hora2min(d.hora), fim = ini + Number(d.duracao);
      if (l.some(r => r.data === d.data && ativa(r) && ini < hora2min(r.hora) + Number(r.duracao) && fim > hora2min(r.hora)))
        throw new Error("Esse horário acabou de ser reservado por outra cliente. Escolha outro, por favor.");
      const r = Object.assign({}, d, { id: "M" + Date.now().toString(36).toUpperCase().slice(-5), status: "aguardando_sinal", criado: Date.now(), expira: Date.now() + AG.minutosParaPagar * 60000 });
      delete r.acao; l.push(r); salvar();
      return { ok: true, id: r.id, expira: r.expira };
    }
    if (d.acao === "desmarcar") {
      const r = l.find(x => String(x.id).toUpperCase() === String(d.id || "").trim().toUpperCase());
      const zap = String(d.whatsapp || "").replace(/\D/g, "");
      if (!r || String(r.whatsapp || "").replace(/\D/g, "").slice(-8) !== zap.slice(-8)) throw new Error("Não achei esse agendamento. Confira o código e o WhatsApp.");
      if (String(r.status).indexOf("cancelado") === 0) throw new Error("Esse horário já foi desmarcado.");
      if (!ativa(r)) throw new Error("Esse horário não está mais reservado.");
      const horas = (new Date(r.data + "T" + r.hora + ":00").getTime() - Date.now()) / 3600000;
      if (horas <= 0) throw new Error("Esse horário já passou. Fale com o salão pelo WhatsApp.");
      const limite = AG.horasCancelamento !== undefined && AG.horasCancelamento !== "" ? Number(AG.horasCancelamento) : 24;
      const devolve = horas >= limite && Number(r.sinal) > 0;
      const resumo = { id: r.id, data: r.data, hora: r.hora, servico: r.servico, sinal: Number(r.sinal), nome: r.nome, status: r.status };
      if (!d.confirmar) return { ok: true, reserva: resumo, horasFaltam: Math.floor(horas), devolve, limite };
      r.status = "cancelado_cliente"; r.devolucao = devolve ? "pendente" : "nao"; salvar();
      return { ok: true, reserva: resumo, devolve, limite };
    }
    if (d.acao === "status") {
      const zap = String(d.whatsapp || "").replace(/\D/g, "").slice(-8), ids = (d.ids || []).map(x => String(x).toUpperCase());
      return { ok: true, itens: l.filter(r => ids.includes(String(r.id).toUpperCase()) && String(r.whatsapp || "").replace(/\D/g, "").slice(-8) === zap)
        .map(r => ({ id: r.id, data: r.data, hora: r.hora, status: r.status === "aguardando_sinal" && Number(r.expira) <= Date.now() ? "expirado" : r.status, devolucao: r.devolucao || "" })) };
    }
    if (String(d.pin || "") !== String(s.pin || "")) throw new Error("Senha errada");
    if (d.acao === "lista") return { ok: true, reservas: l };
    if (d.acao === "entrar") return { ok: true };
    if (d.acao === "salvarConfig") { s.config = d.config; salvar(); return { ok: true }; }
    if (d.acao === "trocarSenha") { s.pin = d.nova; salvar(); return { ok: true }; }
    if (d.acao === "adicionar") {
      const ini = hora2min(d.hora), fim = ini + Number(d.duracao);
      const ch = l.find(r => r.data === d.data && ativa(r) && ini < hora2min(r.hora) + Number(r.duracao) && fim > hora2min(r.hora));
      if (ch && !d.forcar) throw new Error(`CHOQUE: já tem ${ch.nome} às ${ch.hora} nesse horário.`);
      const r = Object.assign({}, d, { id: "M" + Date.now().toString(36).toUpperCase().slice(-5), status: "confirmado", criado: Date.now(), expira: 0 });
      delete r.acao; delete r.pin; delete r.forcar; l.push(r); salvar();
      return { ok: true, id: r.id };
    }
    const r = l.find(x => x.id === d.id); if (!r) throw new Error("Reserva não encontrada");
    if (d.acao === "confirmar") r.status = "confirmado";
    if (d.acao === "cancelar") r.status = "cancelado";
    if (d.acao === "devolvido") r.devolucao = "feita";
    salvar();
    return { ok: true, reserva: r };
  }
  // imita a planilha, para testar sem internet
  function teste(d) {
    const l = lerTeste();
    if (d.acao === "config") { let c = null; try { c = JSON.parse(localStorage.getItem("agenda-config-teste")); } catch (e) {} return { ok: true, config: c }; }
    if (d.acao === "ocupados") return { ok: true, ocupados: l.filter(r => r.data === d.data && ativa(r)).map(r => ({ inicio: r.hora, duracao: r.duracao })) };
    if (d.acao === "reservar") {
      const ini = hora2min(d.hora), fim = ini + Number(d.duracao);
      if (l.some(r => r.data === d.data && ativa(r) && ini < hora2min(r.hora) + Number(r.duracao) && fim > hora2min(r.hora)))
        throw new Error("Esse horário acabou de ser reservado por outra cliente. Escolha outro, por favor.");
      const r = Object.assign({}, d, { id: "T" + Date.now().toString(36).toUpperCase().slice(-5), status: "aguardando_sinal", criado: Date.now(), expira: Date.now() + AG.minutosParaPagar * 60000 });
      delete r.acao; l.push(r); gravarTeste(l);
      return { ok: true, id: r.id, expira: r.expira };
    }
    if (d.acao === "desmarcar") {
      const r = l.find(x => String(x.id).toUpperCase() === String(d.id || "").trim().toUpperCase());
      const zap = String(d.whatsapp || "").replace(/\D/g, "");
      if (!r || String(r.whatsapp || "").replace(/\D/g, "").slice(-8) !== zap.slice(-8)) throw new Error("Não achei esse agendamento. Confira o código e o WhatsApp.");
      if (String(r.status).indexOf("cancelado") === 0) throw new Error("Esse horário já foi desmarcado.");
      if (!ativa(r)) throw new Error("Esse horário não está mais reservado (o prazo do sinal acabou).");
      const horas = (new Date(r.data + "T" + r.hora + ":00").getTime() - Date.now()) / 3600000;
      if (horas <= 0) throw new Error("Esse horário já passou. Fale com o salão pelo WhatsApp.");
      const limite = AG.horasCancelamento !== undefined && AG.horasCancelamento !== "" ? Number(AG.horasCancelamento) : 24;
      const devolve = horas >= limite && Number(r.sinal) > 0;
      const resumo = { id: r.id, data: r.data, hora: r.hora, servico: r.servico, sinal: Number(r.sinal), nome: r.nome, status: r.status };
      if (!d.confirmar) return { ok: true, reserva: resumo, horasFaltam: Math.floor(horas), devolve, limite };
      r.status = "cancelado_cliente"; r.devolucao = devolve ? "pendente" : "nao"; gravarTeste(l);
      return { ok: true, reserva: resumo, devolve, limite };
    }
    if (d.acao === "status") {
      const zap = String(d.whatsapp || "").replace(/\D/g, "").slice(-8), ids = (d.ids || []).map(x => String(x).toUpperCase());
      return { ok: true, itens: l.filter(r => ids.includes(String(r.id).toUpperCase()) && String(r.whatsapp || "").replace(/\D/g, "").slice(-8) === zap)
        .map(r => ({ id: r.id, data: r.data, hora: r.hora, status: r.status === "aguardando_sinal" && Number(r.expira) <= Date.now() ? "expirado" : r.status, devolucao: r.devolucao || "" })) };
    }
    if (d.pin !== (AG.pinTeste || "1234")) throw new Error("Senha errada");
    if (d.acao === "lista") return { ok: true, reservas: l };
    if (d.acao === "entrar") return { ok: true };
    if (d.acao === "salvarConfig") { localStorage.setItem("agenda-config-teste", JSON.stringify(d.config)); return { ok: true }; }
    if (d.acao === "trocarSenha") throw new Error("No modo teste a senha é sempre 1234");
    if (d.acao === "adicionar") {
      const ini = hora2min(d.hora), fim = ini + Number(d.duracao);
      const ch = l.find(r => r.data === d.data && ativa(r) && ini < hora2min(r.hora) + Number(r.duracao) && fim > hora2min(r.hora));
      if (ch && !d.forcar) throw new Error(`CHOQUE: já tem ${ch.nome} às ${ch.hora} nesse horário.`);
      const r = Object.assign({}, d, { id: "T" + Date.now().toString(36).toUpperCase().slice(-5), status: "confirmado", criado: Date.now(), expira: 0 });
      delete r.acao; delete r.pin; delete r.forcar; l.push(r); gravarTeste(l);
      return { ok: true, id: r.id };
    }
    const r = l.find(x => x.id === d.id); if (!r) throw new Error("Reserva não encontrada");
    if (d.acao === "confirmar") r.status = "confirmado";
    if (d.acao === "cancelar") r.status = "cancelado";
    if (d.acao === "devolvido") r.devolucao = "feita";
    gravarTeste(l);
    return { ok: true, reserva: r };
  }

  // ---------- Pix "copia e cola" (padrão do Banco Central) ----------
  const semAcento = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .,\-]/g, "").toUpperCase();
  const campo = (id, v) => id + pad(v.length) + v;
  function crc16(s) {
    let crc = 0xFFFF;
    for (let i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (let k = 0; k < 8; k++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }
  function pixCopiaECola(valor, txid) {
    const p = AG.pix || {};
    if (!p.chave) return "";
    const conta = campo("00", "br.gov.bcb.pix") + campo("01", String(p.chave).trim());
    let s = campo("00", "01") + campo("26", conta) + campo("52", "0000") + campo("53", "986");
    if (valor > 0) s += campo("54", Number(valor).toFixed(2));
    s += campo("58", "BR") + campo("59", semAcento(p.nome || "SALAO").slice(0, 25)) + campo("60", semAcento(p.cidade || "BRASIL").slice(0, 15));
    s += campo("62", campo("05", (String(txid || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25)) || "***"));
    s += "6304";
    return s + crc16(s);
  }

  // ---------- QR Code (gerador próprio, sem internet) ----------
  const QR = (function () {
    const ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
    const BLK_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
    function rsDiv(deg) {
      const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1;
      for (let i = 0; i < deg; i++) {
        for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
        root = mul(root, 2);
      }
      return r;
    }
    function rsRem(data, div) {
      const r = div.map(() => 0);
      data.forEach(b => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => (r[i] ^= mul(c, f))); });
      return r;
    }
    const rawModules = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
    const dataCW = v => Math.floor(rawModules(v) / 8) - ECC_M[v] * BLK_M[v];
    function alignPos(v, size) {
      if (v === 1) return [];
      const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6];
      for (let p = size - 7; out.length < n; p -= step) out.splice(1, 0, p);
      return out;
    }
    function gerar(texto) {
      const bytes = Array.from(new TextEncoder().encode(texto));
      let v = 1;
      for (; v <= 20; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataCW(v) * 8) break;
      if (v > 20) throw new Error("texto grande demais para o QR");
      const cap = dataCW(v) * 8, bits = [];
      const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
      put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
      put(0, Math.min(4, cap - bits.length));
      put(0, (8 - bits.length % 8) % 8);
      for (let pb = 0xEC; bits.length < cap; pb ^= 0xEC ^ 0x11) put(pb, 8);
      const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
      // blocos + correção de erro + intercalação
      const nb = BLK_M[v], el = ECC_M[v], raw = Math.floor(rawModules(v) / 8);
      const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDiv(el), blocks = [];
      for (let i = 0, k = 0; i < nb; i++) {
        const dat = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1)); k += dat.length;
        const ecc = rsRem(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(ecc));
      }
      const cw = [];
      for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) cw.push(b[i]); });
      // matriz
      const size = v * 4 + 17;
      const M = Array.from({ length: size }, () => new Array(size).fill(false));
      const F = Array.from({ length: size }, () => new Array(size).fill(false));
      const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
      for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
      [[3, 3], [size - 4, 3], [3, size - 4]].forEach(([x, y]) => {
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const xx = x + dx, yy = y + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
          if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, dist !== 2 && dist !== 4);
        }
      });
      const ap = alignPos(v, size), last = ap.length - 1;
      ap.forEach((x, i) => ap.forEach((y, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }));
      const formato = mask => {
        const d = (0 << 3) | mask; let r = d; // nível M = 00
        for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
        const b = ((d << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
        for (let i = 0; i <= 5; i++) set(8, i, bit(i));
        set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
        for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
        for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
        for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
        set(8, size - 8, true);
      };
      formato(0); // reserva as áreas
      if (v >= 7) {
        let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
        const b = (v << 12) | r;
        for (let i = 0; i < 18; i++) { const bt = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bt); set(c, a, bt); }
      }
      // dados em zigue-zague
      let i = 0;
      for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
          const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
          if (!F[y][x] && i < cw.length * 8) { M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
        }
      }
      // máscara: testa as 8 e fica com a de menor penalidade
      const regra = [
        (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
        (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
        (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
      ];
      const aplica = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && regra[m](x, y)) M[y][x] = !M[y][x]; };
      const penal = () => {
        let p = 0, escuros = 0;
        for (let y = 0; y < size; y++) for (let lin = 0; lin < 2; lin++) {
          let run = 1;
          for (let x = 1; x < size; x++) {
            const a = lin ? M[x][y] : M[y][x], b = lin ? M[x - 1][y] : M[y][x - 1];
            if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
          }
        }
        for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (M[y][x]) escuros++;
        return p + Math.floor(Math.abs(escuros * 20 - size * size * 10) / (size * size)) * 10;
      };
      let melhor = 0, menor = Infinity;
      for (let m = 0; m < 8; m++) { aplica(m); formato(m); const p = penal(); if (p < menor) { menor = p; melhor = m; } aplica(m); }
      aplica(melhor); formato(melhor);
      return M;
    }
    function svg(texto) {
      const M = gerar(texto), n = M.length, q = 4;
      let d = "";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) d += `M${x + q} ${y + q}h1v1h-1z`;
      return `<svg viewBox="0 0 ${n + 2 * q} ${n + 2 * q}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
    }
    return { gerar, svg };
  })();

  window.AGENDA = {
    cfg: AG, ativa: () => !!(CFG.agenda && Object.keys(AG.horarios || {}).length), modoTeste,
    diasAbertos, horariosLivres, arredondaDur, dataBR,
    ocupados: data => chamar({ acao: "ocupados", data }).then(r => r.ocupados || []),
    reservar: dados => chamar(Object.assign({ acao: "reservar" }, dados)),
    lista: pin => chamar({ acao: "lista", pin }).then(r => r.reservas || []),
    entrar: pin => chamar({ acao: "entrar", pin }),
    lerConfig: () => chamar({ acao: "config" }).then(r => r.config || null),
    salvarConfig: (config, pin) => chamar({ acao: "salvarConfig", config, pin }),
    trocarSenha: (nova, pin) => chamar({ acao: "trocarSenha", nova, pin }),
    confirmar: (id, pin) => chamar({ acao: "confirmar", id, pin }),
    cancelar: (id, pin) => chamar({ acao: "cancelar", id, pin }),
    desmarcar: (id, whatsapp, confirmar) => chamar({ acao: "desmarcar", id, whatsapp, confirmar: !!confirmar }),
    status: (ids, whatsapp) => chamar({ acao: "status", ids, whatsapp }).then(r => r.itens || []),
    devolvido: (id, pin) => chamar({ acao: "devolvido", id, pin }),
    adicionar: (dados, pin) => chamar(Object.assign({ acao: "adicionar", pin }, dados)),
    sinal: valor => Math.ceil(valor * AG.sinalPercentual / 100),
    pixCopiaECola, qrSVG: QR.svg
  };
})();
