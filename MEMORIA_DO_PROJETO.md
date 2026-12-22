# MEMÓRIA DO PROJETO — Agenda Online + Provador de Unhas (`agenda.thaylagabriela.com.br`)

> **Arquivo de continuidade para qualquer agente de IA.**
> Última atualização: **21/12/2026**
> Dossiê completo do ecossistema inteiro também salvo em: `C:\Users\MATAPOMBO\Desktop\MAGIA_DAS_UNHAS\MEMORIA_DO_PROJETO.md`

---

## 1. Papel deste App no Ecossistema Thayla Gabriela

Este app é o **Produto Estrela (R\$ 97,00 — Checkout Kiwify `https://pay.kiwify.com.br/SlJG0RH`)** vendido como Upsell após o curso *Método Esmaltação em Gel 30 Dias (R\$ 27)* e também como produto principal para manicures e nail designers.

- **Grande diferencial real validado:** A reserva com **sinal de 33% no Pix** acabou com **99% das faltas** no estúdio real da Thayla (`Magia das Unhas`, Buritis-RO). Se a cliente falta ou desmarca fora do prazo configurado pelo salão, perde a taxa de 33%.
- **Multi-Salão Automático (SaaS):**
  - Raiz `/` → mantém o salão da Thayla no Google Sheets (`config.js`).
  - `/criar.html` → qualquer compradora cria seu próprio salão em 30 segundos (salvo no Supabase `agenda-thayla`, tabela via RPC `agenda_rpc`), escolhendo % de sinal Pix (33%, 25%, 50%, 0%) e janela de cancelamento (6h, 12h, 24h, 48h).
  - `/salao.html` → painel profissional da manicure com **Agenda**, **Clientes (CRM com alerta de retorno 21–45 dias + WhatsApp em 1 clique)**, **Divulgar & QR (link da bio + plaquinha de mesa imprimível)** e **Configurações**.

---

## 2. Infraestrutura & Regras de Segurança

- **GitHub:** `MATAPOMB0/monte-sua-unha` (GitHub Pages: `https://matapomb0.github.io/monte-sua-unha/`).
- **Supabase:** `agenda-thayla` (`https://quyrxtjqcgiufzrvssbg.supabase.co`, anon key já em `config.js`, schema em `servidor-supabase\01_SCHEMA_MULTI_SALAO.sql`). **NÃO mexer** no projeto `buritis-contrata` da mesma conta.
- **Netlify (bloqueio temporário em 21/12/2026):** site ID `607fab30-a7b6-435a-bec7-9f7e2c090e1e` (`hilarious-cuchufli-9397a7.netlify.app` → `agenda.thaylagabriela.com.br`) retornou `JSONHTTPError: Forbidden` no CLI após muitos deploys no mesmo dia. Se persistir, apontar o CNAME `agenda` no Registro.br para **GitHub Pages ou Cloudflare Pages** (100% grátis, sem limite de deploy).
- **NUNCA commitar no GitHub/deploy público:** `WhatsApp Image 2026-12-02...jpeg` nem `servidor-google\Codigo.gs` (já listados no `.gitignore`).

---

## 3. Identidade Visual & Melhorias Implementadas (`v23`)

- **Paleta Seda Nude & Terracota Rosé:** `#FFFDFB`, `#FBF5EF`, `#F6E9E2`, `#E9D6C8`, tinta `#2B1F1B`, acento `#B86B5E` / `#9B5246`. Sem blocos pretos/escuros pesados, sem emojis amadores.
- **Provador 100% com Fotos Reais da Galeria (`v27` — ZERO figurinha vetorial!):**
  - **Decisão definitiva do usuário:** Descartou a mão SVG/vetorial (no zoom parecia figurinha colada) e aprovou o **Provador 100% com Fotos Reais**.
  - `insp\` (9 fotos na Home + Hero) e `catalogo\` (46 fotos reais 840×920 curadas direto do acervo `Unhas_iCloud` 2026 da Thayla — total ~3,9 MB) alimentam **todos os passos do app**:
    - **Passo 2 (`Formato`)**: 8 fotos reais (*Amendoado, Quadrado, Quadrado arredondado, Redondo, Oval, Bailarina, Stiletto, Batom*).
    - **Passo 3 (`Comprimento`)**: 4 fotos reais (*Curto, Médio, Longo, Extra longo*).
    - **Passo 4 (`Cor e acabamento`)**: todas as cores da paleta + 7 fotos reais de acabamento (*Brilho, Matte, Cromado/Glazed, Perolado, Glitter, Olho de gato 9D, Holográfico*).
    - **Passo 5 (`Decoração`)**: 11 fotos reais (*Lisa, Francesinha, Baby boomer, Degradê, Meia-lua, Marmorizada, Linhas finas, Poá, Coração, Florzinha, Encapsulada*).
  - **Zoom Macro Real (`1×`, `2×`, `3× Close`) + Arraste:** amplia a própria foto real em alta definição para inspecionar brilho, cutícula e acabamento de perto sem artefatos.
  - **Resumo visual em chips + "Enviar minha foto de referência":** a cliente vê todas as escolhas juntas abaixo da foto e ainda pode subir uma referência própria do Pinterest/Instagram que vai junto no agendamento.
  - **Card de envio no WhatsApp (`gerarImagem`)** e **Resultado do Quiz** também usam a foto real em alta definição.
  - Sempre lembrar de incrementar o `?v=XX` em `index.html`, `salao.html`, `criar.html` e `VERSAO` em `sw.js` após alterações de JS/CSS.

---

## 4. Próximos Passos Prioritários para o Próximo Agente

### PRIORIDADE #1 — "Monte sua unha" Interativo usando Texturas/Unhas Reais da Galeria (PEDIDO EXATO DO USUÁRIO)
- **O que o usuário realmente quer:** Ele **GOSTOU** das fotos reais nos cards e na Home (`insp/` e `catalogo/` da `v27` — **MANTER**!), **MAS** ele quer que o palco principal volte a ser o **"Monte sua unha" interativo na mão** (onde a cliente monta formato + comprimento + cor + acabamento + decoração na mão, inclusive dedo por dedo), **PORÉM usando unhas/texturas fotográficas REAIS recortadas da galeria dele (`Unhas_iCloud` / `catalogo/`) ou mapeamento fotográfico real em Canvas/WebGL** em vez de vetor SVG chapado (que no zoom parecia figurinha colada).
- **IMPORTANTE — Nada foi apagado:** Todo o código antigo da mão calibrada (`maos/*.jpg`, `config.js` com os polígonos `p` dos 5 tons de pele, `maoFotoSVG`, `nailSVG`, `renderMinhaMao`) continua intacto dentro de `app.js` (e a versão `v26` com zoom `viewBox` está no commit `a871d81` do Git).
- **Caminho técnico recomendado para o próximo agente:**
  1. Manter os 46 cards de fotos reais (`catalogo/` e `insp/`) na Home e nos botões de opção;
  2. No palco interativo da mão (`renderMontador`), construir um **compositor fotográfico em Canvas 2D / WebGL** que:
     - Usa **texturas fotográficas reais de gel** recortadas das fotos macro da Thayla (`Unhas_iCloud`: brilho espelho, olho de gato 9D, cromado/glazed, matte, glitter, francesinha, marmorizada) e aplica **recoloração fotográfica real (HSL/Luminosity/Multiply preserving real studio specular highlights & real gel depth)** + **deformação por perspectiva (mesh warp)** encaixada exatamente na cutícula da mão real, com integração de luz/sombra da pele e zoom nítido;
     - OU gera/monta camadas fotográficas reais por formato × acabamento (com recoloração fotográfica real em tempo real) + modo "Comparar com foto real da galeria" e "Enviar minha referência".

### PRIORIDADE #2 — Publicar versão final nos domínios (`agenda.thaylagabriela.com.br` e `30dias.thaylagabriela.com.br`)
- Resolver o `JSONHTTPError: Forbidden` do Netlify (testar se liberou a cota mensal ou apontar os CNAMEs `30dias` e `agenda` no Registro.br para **Cloudflare Pages / GitHub Pages**, 100% grátis e sem limite de deploy).

### PRIORIDADE #3 — Teste E2E de Compradora Real (Multi-Salão Supabase)
- Testar `/criar.html` → criar salão de teste no Supabase → abrir link do salão → testar Provador + reserva Pix 33% → conferir no `/salao.html` (abas Agenda, Clientes CRM e Divulgar & QR).
